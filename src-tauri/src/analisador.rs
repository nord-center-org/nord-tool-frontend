//! Analisador de disco (SPEC-40 E024): mapa por tamanho e maiores arquivos de uma pasta da pessoa.
//!
//! Só lê (`arq.ler`). Anda só nas pastas da pessoa (E019), preso à identidade de cada pasta: abre sem seguir atalho,
//! lista pelo handle e só desce no objeto que a pasta de cima listou. Uma análise por vez, com tetos e Parar por pedido.

use std::{io, path::{Path, PathBuf}, sync::{atomic::{AtomicBool, Ordering}, Arc, Mutex}, time::{Duration, Instant}};

use serde::Serialize;
use tauri::{AppHandle, Manager};

use crate::{arquivos, explorador, ponte};

pub const MODULO: &str = "analisador";

#[derive(Clone, Copy, Debug)]
pub struct Limites {
    pub itens: u64,
    pub tempo: Duration,
    /// Até onde desce nas pastas; mais fundo que isso não é lido e a análise fica marcada como cortada.
    pub profundidade: usize,
    /// Quantos níveis de pasta o mapa guarda (o tamanho conta tudo abaixo, mesmo além deste nível).
    pub niveis: usize,
    /// Quantos filhos cada pasta do mapa guarda; o resto vira um bloco "outros" (também durante a leitura).
    pub filhos: usize,
    pub maiores: usize,
}

pub const PADRAO: Limites = Limites { itens: 500_000, tempo: Duration::from_secs(120), profundidade: 64, niveis: 3, filhos: 40, maiores: 50 };

/// Um bloco do mapa: arquivo, pasta (com os maiores filhos) ou "outros" (os menores juntos, `caminho` vazio).
#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Bloco { pub nome: String, pub caminho: String, pub pasta: bool, pub tamanho: u64, pub filhos: Vec<Bloco> }

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Arquivo { pub nome: String, pub caminho: String, pub tamanho: u64 }

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Analise {
    pub raiz: Bloco, pub maiores: Vec<Arquivo>, pub itens: u64, pub sem_acesso: u64,
    /// Parou antes de ler tudo (teto de itens, de profundidade ou de tempo, ou Parar): os tamanhos são o mínimo.
    pub cortada: bool,
}

/// Uma entrada da lista de uma pasta, tirada do handle da pasta (não de uma nova consulta pelo caminho).
struct Entrada { nome: String, id: u64, pasta: bool, especial: bool, tamanho: u64 }

/// O sistema por baixo: abrir uma pasta sem seguir atalho, saber quem ela é e listar pelo handle.
#[cfg(windows)]
mod sistema {
    use super::Entrada;
    use std::{io, os::windows::io::AsRawHandle, path::Path};
    use windows_sys::Win32::{Foundation::*, Storage::FileSystem::*};

    pub struct Pasta(std::fs::File);

    /// Abre a pasta sem seguir ponto de nova análise; recusa o que não é pasta comum. Devolve (volume, índice).
    pub fn abrir(p: &Path) -> io::Result<(Pasta, (u64, u64))> {
        use std::os::windows::fs::OpenOptionsExt;
        let mut o = std::fs::OpenOptions::new();
        o.access_mode(FILE_LIST_DIRECTORY | FILE_READ_ATTRIBUTES).share_mode(FILE_SHARE_READ | FILE_SHARE_WRITE | FILE_SHARE_DELETE);
        let f = o.custom_flags(FILE_FLAG_BACKUP_SEMANTICS | FILE_FLAG_OPEN_REPARSE_POINT).open(p)?;
        let pasta = Pasta(f);
        // SAFETY: estrutura de saída simples, preenchida pela chamada com o handle aberto acima.
        let mut info: BY_HANDLE_FILE_INFORMATION = unsafe { std::mem::zeroed() };
        if unsafe { GetFileInformationByHandle(pasta.0.as_raw_handle(), &mut info) } == 0 {
            return Err(io::Error::last_os_error());
        }
        if info.dwFileAttributes & FILE_ATTRIBUTE_REPARSE_POINT != 0 || info.dwFileAttributes & FILE_ATTRIBUTE_DIRECTORY == 0 {
            return Err(io::Error::other("não é uma pasta comum"));
        }
        Ok((pasta, (u64::from(info.dwVolumeSerialNumber), (u64::from(info.nFileIndexHigh) << 32) | u64::from(info.nFileIndexLow))))
    }

    /// Lista pelo handle (FileIdBothDirectoryInfo), com o índice de cada entrada.
    pub fn listar(p: &Pasta, _caminho: &Path, mut f: impl FnMut(Entrada) -> bool) -> io::Result<()> {
        let mut bloco = vec![0u64; 8 * 1024];
        let mut classe = FileIdBothDirectoryRestartInfo;
        loop {
            // SAFETY: o buffer tem o tamanho informado e alinhamento de 8, que a estrutura pede.
            let ok = unsafe { GetFileInformationByHandleEx(p.0.as_raw_handle(), classe, bloco.as_mut_ptr().cast(), (bloco.len() * 8) as u32) };
            classe = FileIdBothDirectoryInfo;
            if ok == 0 {
                let e = io::Error::last_os_error();
                return if e.raw_os_error() == Some(ERROR_NO_MORE_FILES as i32) { Ok(()) } else { Err(e) };
            }
            let base = bloco.as_ptr().cast::<u8>();
            let mut pos = 0usize;
            loop {
                // SAFETY: o Windows escreveu entradas encadeadas por NextEntryOffset dentro do buffer; cada uma começa
                // alinhada e o nome tem FileNameLength bytes logo depois do campo FileName.
                let (info, nome) = unsafe {
                    let info = &*base.add(pos).cast::<FILE_ID_BOTH_DIR_INFO>();
                    let nome = std::slice::from_raw_parts(info.FileName.as_ptr(), info.FileNameLength as usize / 2);
                    (info, String::from_utf16_lossy(nome))
                };
                if nome != "." && nome != ".." {
                    let a = info.FileAttributes;
                    let e = Entrada { nome, id: info.FileId as u64, pasta: a & FILE_ATTRIBUTE_DIRECTORY != 0, especial: a & FILE_ATTRIBUTE_REPARSE_POINT != 0, tamanho: info.EndOfFile.max(0) as u64 };
                    if !f(e) {
                        return Ok(());
                    }
                }
                if info.NextEntryOffset == 0 {
                    break;
                }
                pos += info.NextEntryOffset as usize;
            }
        }
    }

    /// No Windows a subpasta abre pelo caminho completo, e quem chama confere que é o mesmo objeto listado.
    pub fn abrir_filho(_pai: &Pasta, caminho_pai: &Path, nome: &str) -> io::Result<(Pasta, (u64, u64))> {
        abrir(&caminho_pai.join(nome))
    }
}

/// Fora do Windows (só nos testes, no Linux): a pasta é um descritor aberto sem seguir atalho, a lista sai dele e a
/// subpasta abre relativa a ele, por /proc/self/fd.
#[cfg(not(windows))]
mod sistema {
    use super::Entrada;
    use std::{
        fs, io,
        os::unix::{fs::MetadataExt, fs::OpenOptionsExt, io::AsRawFd},
        path::{Path, PathBuf},
    };

    pub struct Pasta(fs::File);
    const O_DIRECTORY: i32 = 0o200000;
    const O_NOFOLLOW: i32 = 0o400000;

    pub fn abrir(p: &Path) -> io::Result<(Pasta, (u64, u64))> {
        let f = fs::OpenOptions::new().read(true).custom_flags(O_DIRECTORY | O_NOFOLLOW).open(p)?;
        let m = f.metadata()?;
        if !m.is_dir() {
            return Err(io::Error::other("não é uma pasta comum"));
        }
        Ok((Pasta(f), (m.dev(), m.ino())))
    }

    fn pelo_descritor(p: &Pasta) -> PathBuf {
        PathBuf::from(format!("/proc/self/fd/{}", p.0.as_raw_fd()))
    }

    pub fn listar(p: &Pasta, _caminho: &Path, mut f: impl FnMut(Entrada) -> bool) -> io::Result<()> {
        let base = pelo_descritor(p);
        for e in fs::read_dir(&base)? {
            let e = e?;
            let m = fs::symlink_metadata(base.join(e.file_name()))?;
            let especial = !(m.is_dir() || m.is_file());
            if !f(Entrada { nome: e.file_name().to_string_lossy().into_owned(), id: m.ino(), pasta: m.is_dir(), especial, tamanho: m.len() }) {
                break;
            }
        }
        Ok(())
    }

    pub fn abrir_filho(pai: &Pasta, _caminho_pai: &Path, nome: &str) -> io::Result<(Pasta, (u64, u64))> {
        abrir(&pelo_descritor(pai).join(nome))
    }
}

/// A análise em curso (uma por vez): o número do pedido e o sinal de parar dela.
static ATUAL: Mutex<Option<(u64, Arc<AtomicBool>)>> = Mutex::new(None);

struct Vez(Arc<AtomicBool>);
impl Vez {
    fn pegar(pedido: u64) -> Result<Vez, String> {
        let mut atual = ATUAL.lock().unwrap_or_else(|e| e.into_inner());
        if atual.is_some() {
            return Err("já há uma análise em andamento; espere ela parar".into());
        }
        let parar = Arc::new(AtomicBool::new(false));
        *atual = Some((pedido, parar.clone()));
        Ok(Vez(parar))
    }
}
impl Drop for Vez {
    fn drop(&mut self) {
        *ATUAL.lock().unwrap_or_else(|e| e.into_inner()) = None;
    }
}

/// Para a análise do pedido dado; um pedido antigo não para a análise de outro.
pub fn parar(pedido: u64) {
    if let Some((n, sinal)) = ATUAL.lock().unwrap_or_else(|e| e.into_inner()).as_ref() {
        if *n == pedido {
            sinal.store(true, Ordering::SeqCst);
        }
    }
}

/// Teste: roda antes de abrir cada subpasta (para trocar a pasta no meio da análise).
type Gancho<'a> = Option<&'a mut dyn FnMut(&Path)>;

struct Conta<'a> {
    lim: Limites,
    inicio: Instant,
    parar: Arc<AtomicBool>,
    itens: u64,
    sem_acesso: u64,
    /// Parou de ler de vez (teto de itens ou de tempo, ou Parar).
    cortada: bool,
    /// Deixou de descer em alguma pasta funda demais; o resto continua.
    rasa: bool,
    maiores: Vec<Arquivo>,
    antes_de_abrir: Gancho<'a>,
}

impl Conta<'_> {
    fn deve_parar(&mut self) -> bool {
        if !self.cortada && (self.itens >= self.lim.itens || self.inicio.elapsed() > self.lim.tempo || self.parar.load(Ordering::SeqCst)) {
            self.cortada = true;
        }
        self.cortada
    }

    fn guardar_maior(&mut self, a: Arquivo) {
        let pos = self.maiores.partition_point(|m| m.tamanho >= a.tamanho);
        if pos < self.lim.maiores {
            self.maiores.insert(pos, a);
            self.maiores.truncate(self.lim.maiores);
        }
    }
}

/// Soma a pasta já aberta e guarda, até `niveis`, os maiores filhos; abaixo disso só o tamanho.
fn percorrer(pasta: &sistema::Pasta, volume: u64, caminho: &Path, nivel: usize, conta: &mut Conta) -> Bloco {
    let nome = caminho.file_name().map_or_else(|| caminho.to_string_lossy().into_owned(), |n| n.to_string_lossy().into_owned());
    let mut bloco = Bloco { nome, caminho: caminho.to_string_lossy().into_owned(), pasta: true, tamanho: 0, filhos: Vec::new() };
    let mut outros = (0usize, 0u64);
    let lido = sistema::listar(pasta, caminho, |e| {
        if conta.deve_parar() {
            return false;
        }
        conta.itens += 1; // conta também o que fica de fora, para o teto valer
        if e.especial {
            return true;
        }
        let filho_caminho = caminho.join(&e.nome);
        let filho = if e.pasta {
            if nivel + 1 >= conta.lim.profundidade {
                conta.rasa = true;
                return true;
            }
            if let Some(g) = conta.antes_de_abrir.as_mut() {
                g(&filho_caminho);
            }
            match sistema::abrir_filho(pasta, caminho, &e.nome) {
                // Só desce se for o mesmo objeto que esta pasta listou (e no mesmo volume).
                Ok((sub, id)) if id == (volume, e.id) => percorrer(&sub, volume, &filho_caminho, nivel + 1, conta),
                _ => {
                    conta.sem_acesso += 1;
                    return true;
                }
            }
        } else {
            let a = Arquivo { nome: e.nome.clone(), caminho: filho_caminho.to_string_lossy().into_owned(), tamanho: e.tamanho };
            conta.guardar_maior(a.clone());
            Bloco { nome: a.nome, caminho: a.caminho, pasta: false, tamanho: a.tamanho, filhos: Vec::new() }
        };
        bloco.tamanho += filho.tamanho;
        if nivel < conta.lim.niveis {
            bloco.filhos.push(filho);
            // A memória fica limitada durante a leitura: passando do dobro, os menores já viram "outros".
            if bloco.filhos.len() > 2 * conta.lim.filhos {
                juntar(&mut bloco.filhos, conta.lim.filhos, &mut outros);
            }
        }
        true
    });
    if lido.is_err() {
        conta.sem_acesso += 1;
    }
    let cabe = if outros.0 > 0 || bloco.filhos.len() > conta.lim.filhos { conta.lim.filhos.saturating_sub(1).max(1) } else { conta.lim.filhos };
    juntar(&mut bloco.filhos, cabe, &mut outros);
    if outros.0 > 0 {
        bloco.filhos.push(Bloco { nome: format!("{} outros itens", outros.0), caminho: String::new(), pasta: false, tamanho: outros.1, filhos: Vec::new() });
    }
    bloco
}

/// Maiores primeiro; além de `max`, os menores vão para `outros` (quantidade e bytes).
fn juntar(filhos: &mut Vec<Bloco>, max: usize, outros: &mut (usize, u64)) {
    filhos.sort_by(|x, y| y.tamanho.cmp(&x.tamanho).then_with(|| x.nome.cmp(&y.nome)));
    if filhos.len() > max {
        for r in filhos.drain(max..) {
            *outros = (outros.0 + 1, outros.1 + r.tamanho);
        }
    }
}

/// Desce de `atual` (o handle da raiz, aberto na autorização) até `real`, um nome por vez: cada pasta do caminho precisa
/// aparecer na lista da de cima como pasta comum, e o objeto aberto precisa ser esse mesmo. Um ancestral trocado por
/// atalho ou por outra pasta faz a abertura falhar, em vez de levar para fora da raiz.
/// A procura também obedece a Parar e ao teto de tempo (`parou`), porque um ancestral grande demora a listar.
fn abrir_autorizada(real: &Path, raiz: &Path, mut atual: sistema::Pasta, volume: u64, parou: &dyn Fn() -> bool) -> io::Result<(sistema::Pasta, u64)> {
    let recusa = || io::Error::other("o caminho saiu da pasta autorizada");
    let mut caminho = raiz.to_path_buf();
    for parte in real.strip_prefix(raiz).map_err(|_| recusa())?.components() {
        let std::path::Component::Normal(nome) = parte else { return Err(recusa()) };
        let nome = nome.to_string_lossy().into_owned();
        let mut achado = None;
        sistema::listar(&atual, &caminho, |e| { if e.nome == nome { achado = Some((e.id, e.pasta && !e.especial)) } achado.is_none() && !parou() })?;
        if parou() {
            return Err(io::Error::new(io::ErrorKind::Interrupted, "parou"));
        }
        let Some((id, true)) = achado else { return Err(recusa()) };
        let (sub, visto) = sistema::abrir_filho(&atual, &caminho, &nome)?;
        if visto != (volume, id) {
            return Err(recusa());
        }
        (atual, caminho) = (sub, caminho.join(&nome));
    }
    Ok((atual, volume))
}

fn analisar_com(caminho: &str, pastas: &[PathBuf], lim: &Limites, pedido: u64, antes_de_abrir: Gancho) -> Result<Analise, String> {
    analisar_na_vez(Vez::pegar(pedido)?, caminho, pastas, lim, antes_de_abrir)
}

/// Roda a análise na vez já reservada (o comando reserva antes de enfileirar o trabalho, então um Parar que chegue
/// antes do trabalho começar já vale para ele).
fn analisar_na_vez(vez: Vez, caminho: &str, pastas: &[PathBuf], lim: &Limites, antes_de_abrir: Gancho) -> Result<Analise, String> {
    let inicio = Instant::now();
    let parou = || vez.0.load(Ordering::SeqCst) || inicio.elapsed() > lim.tempo;
    // A autorização prende as raízes: cada pasta da pessoa abre aqui, antes de tudo, e a análise desce desse handle.
    let mut raizes: Vec<_> = pastas.iter().filter_map(|r| sistema::abrir(r).ok().map(|(h, (v, _))| (r.clone(), h, v))).collect();
    let (real, raiz) = explorador::conferir_pasta(caminho, pastas)?;
    let mut antes_de_abrir = antes_de_abrir;
    if let Some(g) = antes_de_abrir.as_mut() {
        g(&real);
    }
    let sem_leitura = || "o Windows não deixou ler esta pasta".to_string();
    let (_, aberta, volume) = raizes.iter().position(|(r, ..)| *r == raiz).map(|i| raizes.swap_remove(i)).ok_or_else(sem_leitura)?;
    let (raiz, volume) = abrir_autorizada(&real, &raiz, aberta, volume, &parou)
        .map_err(|e| if e.kind() == io::ErrorKind::Interrupted { "a análise parou antes de começar".to_string() } else { sem_leitura() })?;
    let mut conta = Conta { inicio, lim: *lim, parar: vez.0.clone(), itens: 0, sem_acesso: 0, cortada: false, rasa: false, maiores: Vec::new(), antes_de_abrir };
    let raiz = percorrer(&raiz, volume, &real, 0, &mut conta);
    Ok(Analise { raiz, maiores: conta.maiores, itens: conta.itens, sem_acesso: conta.sem_acesso, cortada: conta.cortada || conta.rasa })
}

/// As pastas da pessoa que dá para analisar, com o nome amigável do explorador (permissão `arq.ler`).
#[tauri::command]
pub fn analisador_raizes(app: AppHandle) -> Result<Vec<explorador::Raiz>, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "arq.ler")?;
    Ok(explorador::raizes(&arquivos::pastas_da_pessoa()))
}

/// Analisa uma pasta da pessoa (permissão `arq.ler`), fora da linha da tela; `pedido` identifica esta análise.
#[tauri::command]
pub async fn analisador_analisar(app: AppHandle, caminho: String, pedido: u64) -> Result<Analise, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "arq.ler")?;
    let vez = Vez::pegar(pedido)?; // antes de enfileirar: Parar ou sair da tela logo depois já acha este pedido
    tauri::async_runtime::spawn_blocking(move || analisar_na_vez(vez, &caminho, &arquivos::pastas_da_pessoa(), &PADRAO, None)).await.map_err(|e| e.to_string())?
}

/// Para a análise do pedido dado; o que já foi lido volta marcado como cortado.
#[tauri::command]
pub fn analisador_parar(pedido: u64) {
    parar(pedido);
}

#[cfg(test)]
mod testes {
    use super::*;
    use std::fs;

    /// Os testes usam a vaga única de análise, então rodam um de cada vez.
    fn serie() -> std::sync::MutexGuard<'static, ()> {
        static SERIE: Mutex<()> = Mutex::new(());
        SERIE.lock().unwrap_or_else(|e| e.into_inner())
    }

    fn pasta(nome: &str) -> PathBuf {
        let p = std::env::temp_dir().join(format!("nordtool-analisador-{nome}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&p);
        fs::create_dir_all(&p).unwrap();
        fs::canonicalize(&p).unwrap()
    }

    fn analisar_em(p: &Path, lim: &Limites) -> Analise {
        analisar_com(&p.to_string_lossy(), &[p.to_path_buf()], lim, 1, None).unwrap()
    }

    /// Atalho para `alvo` em `em`: no Windows, ponto de junção (não pede administrador).
    fn atalho(alvo: &Path, em: &Path) {
        #[cfg(unix)]
        std::os::unix::fs::symlink(alvo, em).unwrap();
        #[cfg(windows)]
        assert!(std::process::Command::new("cmd").args(["/C", "mklink", "/J"]).arg(em).arg(alvo).status().unwrap().success());
    }

    #[test]
    fn soma_mapa_e_maiores_sem_mexer_em_nada() {
        let _s = serie();
        let p = pasta("soma");
        fs::create_dir_all(p.join("Obra").join("Next")).unwrap();
        fs::write(p.join("Obra").join("Next").join("planta.dwg"), vec![0u8; 3000]).unwrap();
        fs::write(p.join("Obra").join("memorial.pdf"), vec![0u8; 1000]).unwrap();
        fs::write(p.join("nota.txt"), b"abc").unwrap();
        let a = analisar_em(&p, &PADRAO);
        assert_eq!((a.raiz.tamanho, a.itens, a.sem_acesso, a.cortada), (4003, 5, 0, false));
        assert_eq!(a.raiz.filhos.iter().map(|f| (f.nome.as_str(), f.tamanho)).collect::<Vec<_>>(), [("Obra", 4000), ("nota.txt", 3)]);
        assert_eq!(a.maiores.iter().map(|m| m.nome.as_str()).collect::<Vec<_>>(), ["planta.dwg", "memorial.pdf", "nota.txt"]);
        // Com um nível só, a pasta fica sem filhos no mapa, mas o tamanho conta tudo.
        let raso = analisar_em(&p, &Limites { niveis: 1, ..PADRAO });
        assert!(raso.raiz.filhos[0].filhos.is_empty() && raso.raiz.filhos[0].tamanho == 4000);
        // Mais fundo que a profundidade não é lido, e a análise avisa.
        let fundo = analisar_em(&p, &Limites { profundidade: 2, ..PADRAO });
        assert_eq!((fundo.cortada, fundo.raiz.tamanho), (true, 1003));
        assert!(p.join("Obra").join("Next").join("planta.dwg").is_file(), "nada foi apagado");
        let _ = fs::remove_dir_all(&p);
    }

    #[test]
    fn junta_os_menores_durante_a_leitura_e_para_no_teto() {
        let _s = serie();
        let p = pasta("teto");
        for i in 0..30u8 {
            fs::write(p.join(format!("a{i:02}.bin")), vec![0u8; usize::from(i) + 1]).unwrap();
        }
        let a = analisar_em(&p, &Limites { filhos: 4, ..PADRAO });
        assert_eq!(a.raiz.filhos.len(), 4);
        assert_eq!(a.raiz.filhos[0].nome, "a29.bin");
        assert_eq!(a.raiz.filhos[3].nome, "27 outros itens");
        assert_eq!(a.raiz.filhos[3].tamanho, (1..=27).sum::<u64>());
        assert_eq!(a.raiz.tamanho, (1..=30).sum::<u64>());
        assert!(a.raiz.filhos[3].caminho.is_empty());
        let curto = analisar_em(&p, &Limites { itens: 3, ..PADRAO });
        assert!(curto.cortada && curto.itens == 3);
        let _ = fs::remove_dir_all(&p);
    }

    #[test]
    fn uma_analise_por_vez_e_parar_so_a_do_pedido() {
        let _s = serie();
        let vez = Vez::pegar(7).unwrap();
        assert!(Vez::pegar(8).is_err());
        parar(8);
        assert!(!vez.0.load(Ordering::SeqCst), "pedido antigo não para a análise de outro");
        parar(7);
        assert!(vez.0.load(Ordering::SeqCst));
        drop(vez);
        assert!(Vez::pegar(9).is_ok());
    }

    #[test]
    fn parar_antes_do_trabalho_comecar_vale_e_a_procura_tem_prazo() {
        let _s = serie();
        let p = pasta("cedo");
        fs::create_dir_all(p.join("Obra")).unwrap();
        fs::write(p.join("Obra").join("a.bin"), b"x").unwrap();
        // O comando reservou a vez e enfileirou; a tela saiu (Parar) antes de o trabalho começar.
        let vez = Vez::pegar(5).unwrap();
        parar(5);
        let a = analisar_na_vez(vez, &p.to_string_lossy(), std::slice::from_ref(&p), &PADRAO, None).unwrap();
        assert_eq!((a.cortada, a.itens), (true, 0), "nada é lido depois do Parar");
        let vez = Vez::pegar(6).unwrap();
        parar(6);
        let sub = p.join("Obra").to_string_lossy().into_owned();
        assert_eq!(analisar_na_vez(vez, &sub, std::slice::from_ref(&p), &PADRAO, None).unwrap_err(), "a análise parou antes de começar");
        // O teto de tempo também vale na procura da pasta pedida.
        let mut demora = |_: &Path| std::thread::sleep(Duration::from_millis(20));
        let curto = Limites { tempo: Duration::from_millis(5), ..PADRAO };
        assert_eq!(analisar_com(&sub, std::slice::from_ref(&p), &curto, 7, Some(&mut demora)).unwrap_err(), "a análise parou antes de começar");
        assert!(Vez::pegar(8).is_ok(), "a vaga volta depois de cada uma");
        let _ = fs::remove_dir_all(&p);
    }

    #[test]
    fn a_raiz_fica_presa_ao_que_foi_autorizado() {
        let _s = serie();
        let (p, fora) = (pasta("raiz"), pasta("raiz-fora"));
        let docs = p.join("perfil").join("Documents");
        fs::create_dir_all(&docs).unwrap();
        fs::write(docs.join("ok.txt"), b"ok").unwrap();
        fs::create_dir_all(fora.join("Documents")).unwrap();
        fs::write(fora.join("Documents").join("fixture-fora.txt"), vec![0u8; 900]).unwrap();
        // Depois da conferência, o ancestral "perfil" vira atalho para fora; em seguida, a própria raiz é trocada.
        let (perfil, velho) = (p.join("perfil"), p.join("perfil-velho"));
        // (No Windows, renomear pasta com handle aberto dentro pode ser recusado: aí a troca nem acontece.)
        let mut ancestral = |c: &Path| if c == docs && fs::rename(&perfil, &velho).is_ok() { atalho(&fora, &perfil) };
        let a = analisar_com(&docs.to_string_lossy(), std::slice::from_ref(&docs), &PADRAO, 1, Some(&mut ancestral)).unwrap();
        assert_eq!(a.maiores.iter().map(|m| m.nome.as_str()).collect::<Vec<_>>(), ["ok.txt"], "lê a raiz autorizada, não a de fora");
        if velho.exists() { fs::remove_dir(&perfil).or_else(|_| fs::remove_file(&perfil)).unwrap(); fs::rename(&velho, &perfil).unwrap() }
        let outra = fora.join("Documents");
        let mut propria = |c: &Path| if c == docs && fs::rename(&docs, p.join("docs-velho")).is_ok() { fs::rename(&outra, &docs).unwrap() };
        let b = analisar_com(&docs.to_string_lossy(), std::slice::from_ref(&docs), &PADRAO, 1, Some(&mut propria)).unwrap();
        assert!(b.maiores.iter().all(|m| m.nome != "fixture-fora.txt"), "a raiz trocada não é lida");
        let _ = (fs::remove_dir_all(&p), fs::remove_dir_all(&fora));
    }

    #[test]
    fn recusa_fora_das_pastas_e_nao_segue_atalho_nem_troca() {
        let _s = serie();
        let p = pasta("fora");
        let fora = pasta("fora-alvo");
        fs::write(fora.join("segredo.bin"), vec![0u8; 5000]).unwrap();
        assert!(analisar_com(&fora.to_string_lossy(), std::slice::from_ref(&p), &PADRAO, 1, None).is_err());
        atalho(&fora, &p.join("atalho"));
        let a = analisar_em(&p, &PADRAO);
        assert_eq!((a.raiz.tamanho, a.itens), (0, 1), "o atalho conta como item, mas o que está do outro lado não");
        fs::remove_dir(p.join("atalho")).or_else(|_| fs::remove_file(p.join("atalho"))).unwrap();
        // Troca no meio: depois da lista, a pasta "Obra" vira atalho antes de ser aberta.
        let (obra, velha) = (p.join("Obra"), p.join("Obra-velha"));
        fs::create_dir(&obra).unwrap();
        fs::write(obra.join("planta.dwg"), b"x").unwrap();
        let mut para_atalho = |c: &Path| if c == obra { fs::rename(&obra, &velha).unwrap(); atalho(&fora, &obra) };
        let t = analisar_com(&p.to_string_lossy(), std::slice::from_ref(&p), &PADRAO, 1, Some(&mut para_atalho)).unwrap();
        assert_eq!((t.raiz.tamanho, t.sem_acesso), (0, 1), "a troca é recusada, e nada de fora entra");
        assert!(t.maiores.iter().all(|m| m.nome != "segredo.bin"));
        // Troca por outra pasta de verdade (mesmo nome, outro objeto): também recusada.
        fs::remove_dir(&obra).or_else(|_| fs::remove_file(&obra)).unwrap();
        fs::rename(&velha, &obra).unwrap();
        let outra = pasta("fora-outra").join("Obra");
        fs::create_dir(&outra).unwrap();
        fs::write(outra.join("grande.bin"), vec![0u8; 900]).unwrap();
        let mut para_pasta = |c: &Path| if c == obra { fs::rename(&obra, &velha).unwrap(); fs::rename(&outra, &obra).unwrap() };
        let t = analisar_com(&p.to_string_lossy(), std::slice::from_ref(&p), &PADRAO, 1, Some(&mut para_pasta)).unwrap();
        assert!(t.maiores.iter().all(|m| m.nome != "grande.bin"), "a pasta trocada não é lida");
        // Troca entre a conferência e a abertura: o ancestral "Obra" da pasta pedida vira atalho para fora.
        fs::create_dir_all(fora.join("Next")).unwrap();
        fs::create_dir_all(obra.join("Next")).unwrap();
        let pedida = obra.join("Next");
        let mut ancestral = |c: &Path| if c == pedida { fs::rename(&obra, p.join("Obra-antiga")).unwrap(); atalho(&fora, &obra) };
        assert!(analisar_com(&pedida.to_string_lossy(), std::slice::from_ref(&p), &PADRAO, 1, Some(&mut ancestral)).is_err(), "o ancestral trocado não leva para fora");
        let _ = (fs::remove_dir_all(&p), fs::remove_dir_all(&fora), fs::remove_dir_all(outra.parent().unwrap()));
    }
}
