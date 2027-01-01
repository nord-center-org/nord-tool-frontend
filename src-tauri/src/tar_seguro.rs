//! O tar do Windows com limites (correção de segurança da E020 e da E021, revisões do Bento no #568 e no #571).
//! A saída é lida aos poucos até um teto, e cada execução tem tempo máximo e pode ser parada pela pessoa. A extração
//! confere todos os nomes antes, roda numa pasta temporária própria vigiada (bytes, itens e espaço livre), recusa
//! atalhos e ligações e só então publica sem sobrescrever. Compactar grava num arquivo temporário próprio e publica
//! do mesmo jeito. Qualquer falha apaga só o que a operação criou.

use std::{
    fs,
    io::{self, Read, Seek, SeekFrom, Write},
    path::{Path, PathBuf},
    process::{Command, Stdio},
    sync::{
        atomic::{AtomicBool, AtomicU64, Ordering},
        Arc,
    },
    thread,
    time::{Duration, Instant},
};

use crate::explorador_acoes::{caminho_simples, id_de, publicar, reservar_temporaria, soltar, Reserva};

#[derive(Clone, Copy, Debug)]
pub struct Limites {
    /// Bytes de saída guardados (listagem) ou contados (teste) antes de parar.
    pub saida: u64,
    /// Bytes que a extração ou a compactação podem gravar.
    pub bytes: u64,
    pub itens: u64,
    pub tempo: Duration,
}

pub const PADRAO: Limites = Limites { saida: 8 << 20, bytes: 20 << 30, itens: 20_000, tempo: Duration::from_secs(30 * 60) };
pub const LISTAR: Limites = Limites { saida: 1 << 20, bytes: 0, itens: 0, tempo: Duration::from_secs(60) };
const MARGEM_DISCO: u64 = 1 << 30;
const NAO_ACHADO: &str = "o extrator do Windows (tar.exe) não foi encontrado neste computador";
pub const PASSOU: &str = "o conteúdo passa do limite seguro (20 GB, 20.000 itens ou o espaço livre do disco)";

/// Sobe a cada pedido de parar; cada execução para quando o número muda depois que ela começou.
static GERACAO: AtomicU64 = AtomicU64::new(0);

pub fn parar_tudo() {
    GERACAO.fetch_add(1, Ordering::SeqCst);
}

/// Uma operação do tar por vez no programa todo; a vez é devolvida quando sai de escopo.
static OCUPADO: AtomicBool = AtomicBool::new(false);
struct Vez;
impl Vez {
    fn pegar() -> Result<Vez, String> {
        OCUPADO.compare_exchange(false, true, Ordering::SeqCst, Ordering::SeqCst).map(|_| Vez).map_err(|_| "já há uma operação com arquivo compactado em andamento".into())
    }
}
impl Drop for Vez {
    fn drop(&mut self) {
        OCUPADO.store(false, Ordering::SeqCst);
    }
}

/// O tar do sistema pelo caminho completo, para não rodar um tar.exe que alguém tenha posto em outra pasta do PATH.
pub fn tar() -> Command {
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        const SEM_JANELA: u32 = 0x0800_0000;
        let raiz = std::env::var_os("SystemRoot").map(PathBuf::from).unwrap_or_else(|| PathBuf::from(r"C:\Windows"));
        let mut c = Command::new(raiz.join("System32").join("tar.exe"));
        c.creation_flags(SEM_JANELA);
        c
    }
    #[cfg(not(windows))]
    Command::new("tar")
}

/// Quantos itens e bytes há sob `p` (o próprio `p` conta como item se for arquivo).
/// Qualquer erro de leitura vira erro: quem vigia trata como passar do limite.
pub fn medir(p: &Path) -> io::Result<(u64, u64)> {
    let meta = fs::symlink_metadata(p)?;
    if !meta.is_dir() {
        return Ok((1, meta.len()));
    }
    let mut total = (1, 0);
    for e in fs::read_dir(p)? {
        let (i, b) = medir(&e?.path())?;
        total = (total.0 + i, total.1 + b);
    }
    Ok(total)
}

/// Roda o tar sem entrada (arquivo com senha falha em vez de esperar). Com `guardar`, devolve até `saida` bytes da
/// saída e marca `cortado` se passou (parando o tar); sem `guardar`, só conta, e passar de `saida` é erro. `vigiar`
/// é a pasta ou o arquivo que não pode passar de `bytes` nem de `itens`.
pub fn rodar(args: &[&str], lim: &Limites, guardar: bool, vigiar: Option<&Path>, erro: &str) -> Result<(String, bool), String> {
    rodar_de(None, args, lim, guardar, vigiar, erro)
}

/// Como `rodar`, lendo `fonte` (do começo) pela entrada padrão; o tar recebe o próprio handle, que dá para voltar.
fn rodar_de(fonte: Option<&fs::File>, args: &[&str], lim: &Limites, guardar: bool, vigiar: Option<&Path>, erro: &str) -> Result<(String, bool), String> {
    let geracao = GERACAO.load(Ordering::SeqCst);
    let entrada = match fonte {
        Some(mut f) => Stdio::from(f.seek(SeekFrom::Start(0)).and_then(|_| f.try_clone()).map_err(|_| erro.to_string())?),
        None => Stdio::null(),
    };
    let mut filho = tar().args(args).stdin(entrada).stdout(Stdio::piped()).stderr(Stdio::null()).spawn().map_err(|_| NAO_ACHADO.to_string())?;
    let mut saida = filho.stdout.take().ok_or(NAO_ACHADO)?;
    let estourou = Arc::new(AtomicBool::new(false));
    let (teto, sinal) = (lim.saida, estourou.clone());
    let leitor = thread::spawn(move || {
        let (mut guardado, mut total, mut bloco) = (Vec::new(), 0u64, vec![0u8; 64 * 1024]);
        while let Ok(n) = saida.read(&mut bloco) {
            if n == 0 {
                break;
            }
            total += n as u64;
            if guardar {
                guardado.extend_from_slice(&bloco[..n.min((teto as usize).saturating_sub(guardado.len()))]);
            }
            if total > teto {
                sinal.store(true, Ordering::SeqCst);
                break;
            }
        }
        guardado
    });
    let (inicio, mut ultima) = (Instant::now(), Instant::now());
    let fim: Result<bool, String> = loop {
        let parado = if estourou.load(Ordering::SeqCst) {
            Some(if guardar { None } else { Some(PASSOU) })
        } else if inicio.elapsed() > lim.tempo {
            Some(Some("o extrator demorou demais e foi parado"))
        } else if GERACAO.load(Ordering::SeqCst) != geracao {
            Some(Some("parado a pedido"))
        } else if let Some(p) = vigiar.filter(|_| ultima.elapsed() >= Duration::from_secs(1)) {
            ultima = Instant::now();
            let (itens, bytes) = medir(p).unwrap_or((u64::MAX, u64::MAX));
            let sem_disco = p.parent().is_some_and(|d| livre(d).map_or(true, |n| n < MARGEM_DISCO / 2));
            (itens > lim.itens.max(1) || bytes > lim.bytes || sem_disco).then_some(Some(PASSOU))
        } else {
            None
        };
        if let Some(motivo) = parado {
            let _ = filho.kill();
            let _ = filho.wait();
            break match motivo {
                None => Ok(true), // listagem cortada: o que veio basta
                Some(m) => Err(m.to_string()),
            };
        }
        match filho.try_wait() {
            Ok(Some(s)) => break Ok(s.success()),
            Err(_) => break Err(erro.to_string()),
            Ok(None) => {}
        }
        thread::sleep(Duration::from_millis(50));
    };
    let guardado = leitor.join().unwrap_or_default();
    let texto = String::from_utf8_lossy(&guardado).into_owned();
    // Quando a leitura para no teto, o tar pode sair com erro por ter perdido a saída: isso é corte, não defeito.
    let cortou = estourou.load(Ordering::SeqCst);
    // Uma operação rápida pode terminar antes da primeira vigia: confere uma última vez.
    let passou = vigiar.is_some_and(|p| {
        let (itens, bytes) = medir(p).unwrap_or((u64::MAX, u64::MAX));
        itens > lim.itens.max(1) || bytes > lim.bytes
    });
    match fim {
        Ok(_) if cortou && guardar => Ok((texto, true)),
        Ok(_) if cortou || passou => Err(PASSOU.into()),
        Ok(true) => Ok((texto, false)),
        Ok(false) => Err(erro.to_string()),
        Err(e) => Err(e),
    }
}

/// Recusa nomes que tentariam sair da pasta ou criar algo especial: absolutos, com unidade ou fluxo do NTFS (":"),
/// com ".." ou com caracteres de controle.
pub fn conferir_nomes(nomes: &[String]) -> Result<(), String> {
    for n in nomes {
        let t = n.replace('\\', "/");
        // O Windows também trata "nome." e "nome " como "nome", e CON, NUL, COM1... como aparelhos.
        let ambiguo = |p: &str| {
            let base = p.split('.').next().unwrap_or("").to_ascii_uppercase();
            p.ends_with(['.', ' ']) && p != "." || p.contains(['<', '>', '"', '|', '?', '*']) || ["CON", "PRN", "AUX", "NUL"].contains(&base.as_str()) || (base.len() == 4 && (base.starts_with("COM") || base.starts_with("LPT")) && base.as_bytes()[3].is_ascii_digit())
        };
        if t.starts_with('/') || t.contains(':') || t.split('/').any(|p| p == ".." || ambiguo(p)) || t.chars().any(char::is_control) {
            return Err("o arquivo tem um item com nome perigoso (caminho absoluto, \"..\" ou nome que o Windows confunde), então não foi extraído".into());
        }
    }
    Ok(())
}

const LIGACAO: &str = "o arquivo tem atalhos, ligações ou itens especiais, que o NordTool não extrai";

/// Antes de extrair, pela listagem detalhada (`-tv`, na mesma ordem de `-t`): só arquivos comuns e pastas, sem
/// ligação nenhuma (simbólica, física ou aparelho), e a soma dos tamanhos declarados dentro do teto. Linha que não
/// dá para ler com certeza é recusada. Devolve os bytes que a extração vai gravar.
pub fn conferir_tipos(detalhada: &str, nomes: &[String], lim: &Limites) -> Result<u64, String> {
    let linhas: Vec<&str> = detalhada.lines().filter(|l| !l.is_empty()).collect();
    if linhas.len() != nomes.len() {
        return Err(LIGACAO.into());
    }
    let mut total = 0u64;
    for (l, n) in linhas.iter().zip(nomes) {
        let t: Vec<&str> = l.split_whitespace().collect();
        // GNU: modo dono/grupo tamanho data…; libarchive (o tar do Windows): modo ligações dono grupo tamanho mês…
        let tamanho = t.get(if t.get(1).is_some_and(|d| d.contains('/')) { 2 } else { 4 }).and_then(|x| x.parse::<u64>().ok());
        let comum = l.starts_with(['-', 'd']) && l.ends_with(&format!(" {n}")) && !l.contains(" -> ") && !l.contains(" link to ");
        total = total.saturating_add(tamanho.filter(|_| comum).ok_or(LIGACAO)?);
    }
    if total > lim.bytes { Err(PASSOU.into()) } else { Ok(total) }
}

/// Depois da extração, percorrendo tudo e falhando em qualquer erro de leitura: nada de atalhos, pontos de junção
/// ou outros pontos de nova análise do NTFS, e dentro dos limites.
fn conferir_arvore(p: &Path, lim: &Limites) -> Result<(), String> {
    fn percorrer(p: &Path, conta: &mut (u64, u64)) -> std::io::Result<bool> {
        for e in fs::read_dir(p)? {
            let caminho = e?.path();
            let m = fs::symlink_metadata(&caminho)?;
            #[cfg(windows)]
            let especial = std::os::windows::fs::MetadataExt::file_attributes(&m) & 0x400 != 0; // FILE_ATTRIBUTE_REPARSE_POINT
            #[cfg(not(windows))]
            let especial = false;
            if especial || !(m.is_dir() || m.is_file()) {
                return Ok(false);
            }
            *conta = (conta.0 + 1, conta.1 + m.len());
            if m.is_dir() && !percorrer(&caminho, conta)? {
                return Ok(false);
            }
        }
        Ok(true)
    }
    let mut conta = (0, 0);
    match percorrer(p, &mut conta) {
        Ok(true) if conta.0 <= lim.itens && conta.1 <= lim.bytes => Ok(()),
        Ok(true) => Err(PASSOU.into()),
        Ok(false) => Err(LIGACAO.into()),
        Err(_) => Err("não deu para conferir o que foi extraído".into()),
    }
}

#[cfg(windows)]
fn livre(p: &Path) -> Result<u64, String> {
    use std::os::windows::ffi::OsStrExt;
    use windows_sys::Win32::Storage::FileSystem::GetDiskFreeSpaceExW;
    let c: Vec<u16> = std::ffi::OsStr::new(&caminho_simples(p)).encode_wide().chain(Some(0)).collect();
    let mut n = 0u64;
    // SAFETY: `c` termina em zero e vive até o fim; os outros ponteiros de saída podem ser nulos.
    let ok = unsafe { GetDiskFreeSpaceExW(c.as_ptr(), &mut n, std::ptr::null_mut(), std::ptr::null_mut()) };
    if ok == 0 { Err("não deu para ver o espaço livre do disco".into()) } else { Ok(n) }
}

/// Fora do Windows (só nos testes) não há consulta: o teto de bytes vale sozinho.
#[cfg(not(windows))]
fn livre(_p: &Path) -> Result<u64, String> {
    Ok(u64::MAX)
}

/// Quanto a operação pode gravar em `pasta`: o limite, sem deixar o disco com menos de 1 GB livre.
fn teto_de_bytes(pasta: &Path, lim: &Limites) -> Result<Limites, String> {
    let teto = lim.bytes.min(livre(pasta)?.saturating_sub(MARGEM_DISCO));
    if teto == 0 {
        return Err("pouco espaço livre no disco".into());
    }
    Ok(Limites { bytes: teto, ..*lim })
}

/// Cópia própria do arquivo compactado, num temporário de `pai`. No Windows o handle fica aberto só para leitura e
/// só com leitura compartilhada: enquanto ele existe, nenhum programa grava, renomeia ou apaga a cópia.
pub(crate) struct Copia {
    reserva: Reserva,
    pub(crate) arquivo: fs::File,
    resumo: Vec<u8>,
}

fn resumo_de(mut f: &fs::File) -> io::Result<Vec<u8>> {
    use sha2::{Digest, Sha256};
    let mut h = Sha256::new();
    f.seek(SeekFrom::Start(0))?;
    let mut bloco = vec![0u8; 1 << 16];
    loop {
        match f.read(&mut bloco)? {
            0 => return Ok(h.finalize().to_vec()),
            n => h.update(&bloco[..n]),
        }
    }
}

fn abrir_travado(p: &Path) -> io::Result<fs::File> {
    let mut o = fs::OpenOptions::new();
    o.read(true);
    #[cfg(windows)]
    std::os::windows::fs::OpenOptionsExt::share_mode(&mut o, 1); // FILE_SHARE_READ
    o.open(p)
}

pub(crate) fn copia_privada(arquivo: &Path, pai: &Path, lim: &Limites) -> Result<Copia, String> {
    let abrir = "o Windows não conseguiu abrir este arquivo";
    let origem = fs::File::open(arquivo).map_err(|_| abrir)?;
    let mut reserva = reservar_temporaria(pai, false)?;
    let feito = (|| {
        let mut destino = reserva.arquivo.take().ok_or(abrir)?;
        let copiados = io::copy(&mut (&origem).take(lim.bytes + 1), &mut destino).and_then(|n| destino.flush().map(|_| n)).map_err(|_| abrir)?;
        drop(destino);
        if copiados > lim.bytes {
            return Err(PASSOU.to_string());
        }
        let arquivo = abrir_travado(&reserva.caminho).map_err(|_| abrir)?;
        // Conferido já travado: ainda é o objeto criado por esta operação, com os bytes copiados.
        let resumo = resumo_de(&arquivo).map_err(|_| abrir)?;
        if id_de(&reserva.caminho) != Some(reserva.id) || arquivo.metadata().map_or(true, |m| m.len() != copiados) {
            return Err("a cópia do arquivo foi trocada por outro programa".into());
        }
        Ok((arquivo, resumo))
    })();
    match feito {
        Ok((arquivo, resumo)) => Ok(Copia { reserva, arquivo, resumo }),
        Err(e) => {
            soltar(&reserva);
            Err(e)
        }
    }
}

/// Extrai `arquivo` numa pasta nova `nome` em `pai`, com todas as conferências; devolve a pasta publicada. O tar nunca
/// reabre o caminho: as três passadas (listagem, listagem detalhada e extração) leem a mesma cópia travada.
pub fn extrair(arquivo: &Path, pai: &Path, nome: &str, lim: &Limites) -> Result<PathBuf, String> {
    let _vez = Vez::pegar()?;
    let lim = teto_de_bytes(pai, lim)?;
    let copia = copia_privada(arquivo, pai, &lim)?;
    let feito = extrair_copia(&copia, pai, nome, &lim);
    let Copia { reserva, arquivo, .. } = copia;
    drop(arquivo); // destrava, e o temporário só sai se ainda for o nosso
    soltar(&reserva);
    feito
}

pub(crate) fn extrair_copia(copia: &Copia, pai: &Path, nome: &str, lim: &Limites) -> Result<PathBuf, String> {
    let fonte = Some(&copia.arquivo);
    let (lista, cortada) = rodar_de(fonte, &["-tf", "-"], lim, true, None, "o Windows não conseguiu abrir este arquivo")?;
    let nomes: Vec<String> = lista.lines().filter(|l| !l.is_empty()).map(str::to_string).collect();
    if cortada || nomes.len() as u64 > lim.itens {
        return Err(PASSOU.into());
    }
    conferir_nomes(&nomes)?;
    let (detalhada, cortada) = rodar_de(fonte, &["-tvf", "-"], lim, true, None, "o Windows não conseguiu abrir este arquivo")?;
    if cortada {
        return Err(PASSOU.into());
    }
    // A cópia já ocupa o disco: o que a extração pode gravar é o teto menos ela.
    let tamanho = copia.arquivo.metadata().map_err(|_| "o Windows não conseguiu abrir este arquivo")?.len();
    let lim = Limites { bytes: lim.bytes.saturating_sub(tamanho), ..*lim };
    conferir_tipos(&detalhada, &nomes, &lim)?;
    let temp = reservar_temporaria(pai, true)?;
    let feito = rodar_de(fonte, &["-xkf", "-", "-C", &caminho_simples(&temp.caminho)], &lim, false, Some(&temp.caminho), "o Windows não conseguiu extrair: arquivo com senha, estragado, com itens repetidos ou formato que esta versão do Windows não abre")
        .and_then(|_| conferir_arvore(&temp.caminho, &lim))
        .and_then(|_| match resumo_de(&copia.arquivo) {
            Ok(r) if r == copia.resumo => Ok(()),
            _ => Err("o arquivo compactado mudou durante a extração".to_string()),
        });
    if let Err(e) = feito {
        soltar(&temp);
        return Err(e);
    }
    publicar(temp, pai, nome, true)
}

/// Compacta `item` (de dentro de `pai`) num arquivo temporário próprio e publica como `nome_final`, sem sobrescrever.
pub fn compactar(item: &Path, pai: &Path, nome_final: &str, formato: &str, lim: &Limites) -> Result<PathBuf, String> {
    let entrada = item.file_name().ok_or("item sem nome")?.to_string_lossy().into_owned();
    // O tar lê "@nome" como outro arquivo e "-nome" como opção, então esses vão com "./".
    let entrada = if entrada.starts_with(['-', '@']) { format!("./{entrada}") } else { entrada };
    let _vez = Vez::pegar()?;
    let lim = teto_de_bytes(pai, lim)?;
    // O arquivo novo fica perto do tamanho do que entra; o que passaria do teto nem começa.
    if medir(item).map_or(true, |m| m.1 > lim.bytes) {
        return Err(PASSOU.into());
    }
    let mut temp = reservar_temporaria(pai, false)?;
    temp.arquivo = None; // o tar grava pelo caminho no mesmo objeto (sem trocar o arquivo), conferido ao publicar
    let feito = rodar(&["--format", formato, "-cf", &caminho_simples(&temp.caminho), "-C", &caminho_simples(pai), &entrada], &lim, false, Some(&temp.caminho), "o Windows não conseguiu compactar: algum arquivo pode estar aberto em outro programa");
    if let Err(e) = feito {
        soltar(&temp);
        return Err(e);
    }
    publicar(temp, pai, nome_final, false)
}

/// Lê o arquivo inteiro sem gravar nada (o tar confere as somas de cada item), com teto de bytes e de tempo.
pub fn testar(arquivo: &Path, lim: &Limites) -> Result<(), String> {
    let _vez = Vez::pegar()?;
    let lim = Limites { saida: lim.bytes, ..*lim };
    rodar(&["-xOf", &caminho_simples(arquivo)], &lim, false, None, "o arquivo está com defeito: algum item não pôde ser lido").map(|_| ())
}

#[cfg(test)]
pub(crate) mod testes {
    use super::*;

    /// Os testes que usam o tar rodam um de cada vez, como o programa (uma operação por vez).
    pub fn serie() -> std::sync::MutexGuard<'static, ()> {
        static SERIE: std::sync::Mutex<()> = std::sync::Mutex::new(());
        SERIE.lock().unwrap_or_else(|e| e.into_inner())
    }

    #[test]
    fn nomes_perigosos_sao_recusados() {
        let ok = |v: &[&str]| conferir_nomes(&v.iter().map(|s| s.to_string()).collect::<Vec<_>>()).is_ok();
        assert!(ok(&["Obra/", "Obra/planta.dwg", "a..b.txt", "./x"]));
        for ruim in ["/etc/x", "\\x", "C:/Windows/x", "C:x", "a/../../b", "..\\fora.txt", "x.txt:fluxo", "a\u{1}b", "Obra./x", "Obra /x", "nul.txt", "COM1", "a?b"] {
            assert!(!ok(&[ruim]), "{ruim}");
        }
    }

    #[test]
    fn listagem_detalhada_so_aceita_comuns_e_soma_tamanhos() {
        let nomes = |v: &[&str]| v.iter().map(|s| s.to_string()).collect::<Vec<_>>();
        let gnu = "drwxr-xr-x 0/0 0 2027-01-01 00:40 d/\n-rw-r--r-- root/root 3 2027-01-01 00:40 d/a b.txt\n";
        let bsd = "drwxr-xr-x  0 0      0        0 Jan  1 00:40 d/\n-rw-r--r--  0 root   root     3 Jan  1 00:40 d/a b.txt\n";
        for l in [gnu, bsd] {
            assert_eq!(conferir_tipos(l, &nomes(&["d/", "d/a b.txt"]), &PADRAO), Ok(3));
            assert_eq!(conferir_tipos(l, &nomes(&["d/", "d/a b.txt"]), &Limites { bytes: 2, ..PADRAO }).unwrap_err(), PASSOU);
            assert!(conferir_tipos(l, &nomes(&["d/"]), &PADRAO).is_err(), "contagem diferente");
        }
        for ruim in ["hrw-r--r-- 0/0 0 2027-01-01 00:40 h link to d/a", "-rw-r--r-- 0/0 0 2027-01-01 00:40 h link to h", "lrwxrwxrwx 0/0 0 2027-01-01 00:40 h -> /etc", "prw-r--r-- 0/0 0 2027-01-01 00:40 h", "crw-r--r-- 0/0 1,3 2027-01-01 00:40 h", "-rw-r--r-- 0/0 x 2027-01-01 00:40 h"] {
            assert!(conferir_tipos(ruim, &nomes(&["h"]), &PADRAO).is_err(), "{ruim}");
        }
    }

    #[test]
    fn uma_operacao_por_vez() {
        let _s = serie();
        let vez = Vez::pegar().unwrap();
        assert!(Vez::pegar().is_err());
        drop(vez);
        assert!(Vez::pegar().is_ok());
    }

    /// Um .tar escrito à mão (ustar), para testar entradas que o próprio tar não criaria.
    pub fn tar_manual(entradas: &[(&str, u8, &[u8], &str)]) -> Vec<u8> {
        let mut v = Vec::new();
        for (nome, tipo, dados, ligacao) in entradas {
            let mut h = [0u8; 512];
            h[..nome.len()].copy_from_slice(nome.as_bytes());
            h[100..107].copy_from_slice(b"0000644");
            h[108..115].copy_from_slice(b"0000000");
            h[116..123].copy_from_slice(b"0000000");
            h[124..135].copy_from_slice(format!("{:011o}", dados.len()).as_bytes());
            h[136..147].copy_from_slice(b"00000000000");
            h[156] = *tipo;
            h[157..157 + ligacao.len()].copy_from_slice(ligacao.as_bytes());
            h[257..263].copy_from_slice(b"ustar\0");
            h[263..265].copy_from_slice(b"00");
            h[148..156].copy_from_slice(b"        ");
            let soma: u32 = h.iter().map(|&b| u32::from(b)).sum();
            h[148..155].copy_from_slice(format!("{soma:06o}\0").as_bytes());
            v.extend_from_slice(&h);
            v.extend_from_slice(dados);
            v.resize(v.len().div_ceil(512) * 512, 0);
        }
        v.resize(v.len() + 1024, 0);
        v
    }

    fn pasta(nome: &str) -> PathBuf {
        let p = std::env::temp_dir().join(format!("nordtool-tar-{nome}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&p);
        fs::create_dir_all(&p).unwrap();
        fs::canonicalize(&p).unwrap()
    }

    fn so(p: &Path) -> Vec<String> {
        let mut v: Vec<String> = fs::read_dir(p).unwrap().flatten().map(|e| e.file_name().to_string_lossy().into_owned()).collect();
        v.sort();
        v
    }

    #[test]
    #[ignore = "usa o tar do sistema; roda no job do exe"]
    fn extrai_com_conferencias_e_limpa_quando_recusa() {
        let _s = serie();
        let p = pasta("extrair");
        fs::write(p.join("bom.tar"), tar_manual(&[("Obra/", b'5', b"", ""), ("Obra/planta.txt", b'0', b"abc", "")])).unwrap();
        fs::create_dir(p.join("bom")).unwrap();
        let alvo = extrair(&p.join("bom.tar"), &p, "bom", &PADRAO).unwrap();
        assert_eq!(alvo, p.join("bom (2)"), "não usa a pasta que já existe");
        assert_eq!(fs::read(alvo.join("Obra").join("planta.txt")).unwrap(), b"abc");

        fs::write(p.join("fuga.tar"), tar_manual(&[("../fora.txt", b'0', b"x", "")])).unwrap();
        assert!(extrair(&p.join("fuga.tar"), &p, "fuga", &PADRAO).unwrap_err().contains("perigoso"));
        fs::write(p.join("abs.tar"), tar_manual(&[("C:/abs.txt", b'0', b"x", "")])).unwrap();
        assert!(extrair(&p.join("abs.tar"), &p, "abs", &PADRAO).is_err());
        fs::write(p.join("link.tar"), tar_manual(&[("atalho", b'2', b"", "C:/Windows")])).unwrap();
        assert!(extrair(&p.join("link.tar"), &p, "link", &PADRAO).is_err(), "ligação simbólica não passa");
        for (n, e) in [("fisica", vec![("a.txt", b'0', &b"x"[..], ""), ("b.txt", b'1', b"", "a.txt")]), ("filho", vec![("atalho", b'2', b"", ".."), ("atalho/filho.txt", b'0', b"x", "")]), ("aparelho", vec![("fifo", b'6', b"", "")]), ("windows", vec![("nul.txt", b'0', b"x", "")])] {
            fs::write(p.join(format!("{n}.tar")), tar_manual(&e)).unwrap();
            assert!(extrair(&p.join(format!("{n}.tar")), &p, n, &PADRAO).is_err(), "{n}");
        }
        fs::write(p.join("grande.tar"), tar_manual(&[("muito.bin", b'0', &[1u8; 5000], "")])).unwrap();
        let pequeno = Limites { bytes: 1000, ..PADRAO };
        assert_eq!(extrair(&p.join("grande.tar"), &p, "grande", &pequeno).unwrap_err(), PASSOU);
        let poucos = Limites { itens: 1, ..PADRAO };
        assert_eq!(extrair(&p.join("bom.tar"), &p, "bom", &poucos).unwrap_err(), PASSOU);

        let tar = ["abs", "aparelho", "filho", "fisica", "fuga", "grande", "link", "windows"].map(|n| format!("{n}.tar"));
        let mut esperado: Vec<String> = ["bom", "bom (2)", "bom.tar"].map(String::from).into();
        esperado.extend(tar);
        esperado.sort();
        assert_eq!(so(&p), esperado, "nada sobrou das recusadas");
        assert!(!p.parent().unwrap().join("fora.txt").exists() && !p.parent().unwrap().join("filho.txt").exists());
        let _ = fs::remove_dir_all(&p);
    }

    #[test]
    #[ignore = "usa o tar do sistema; roda no job do exe"]
    fn extrai_da_copia_travada_mesmo_se_o_arquivo_mudar() {
        let _s = serie();
        let p = pasta("copia");
        fs::write(p.join("a.tar"), tar_manual(&[("ok.txt", b'0', b"abc", "")])).unwrap();
        let copia = copia_privada(&p.join("a.tar"), &p, &PADRAO).unwrap();
        // O original trocado depois da conferência não chega ao tar.
        fs::write(p.join("a.tar"), tar_manual(&[("atalho", b'2', b"", "C:/Windows"), ("atalho/x.txt", b'0', b"x", "")])).unwrap();
        let alvo = extrair_copia(&copia, &p, "a", &PADRAO).unwrap();
        assert_eq!(so(&alvo), ["ok.txt"]);
        // A própria cópia: o Windows não deixa gravar; fora dele, a conferência do fim recusa antes de publicar.
        let gravar = fs::OpenOptions::new().append(true).open(&copia.reserva.caminho);
        if cfg!(windows) {
            assert!(gravar.is_err());
        } else {
            gravar.unwrap().write_all(&[0u8; 512]).unwrap();
            assert!(extrair_copia(&copia, &p, "b", &PADRAO).is_err());
            assert!(!p.join("b").exists());
        }
        let Copia { reserva, arquivo, .. } = copia;
        drop(arquivo);
        soltar(&reserva);
        assert_eq!(so(&p), ["a", "a.tar"], "a cópia e o temporário saíram");
        let _ = fs::remove_dir_all(&p);
    }

    #[test]
    #[ignore = "usa o tar do sistema; roda no job do exe"]
    fn listagem_cortada_e_teste_com_teto() {
        let _s = serie();
        let p = pasta("listar");
        let nomes: Vec<String> = (0..300).map(|i| format!("pasta/arquivo-com-nome-comprido-{i:04}.txt")).collect();
        let entradas: Vec<(&str, u8, &[u8], &str)> = nomes.iter().map(|n| (n.as_str(), b'0', &b"x"[..], "")).collect();
        fs::write(p.join("muitos.tar"), tar_manual(&entradas)).unwrap();
        let arq = caminho_simples(&p.join("muitos.tar"));
        let pouca = Limites { saida: 1000, ..LISTAR };
        let (texto, cortado) = rodar(&["-tf", &arq], &pouca, true, None, "erro").unwrap();
        assert!(cortado && texto.len() <= 1000);
        assert!(!rodar(&["-tf", &arq], &LISTAR, true, None, "erro").unwrap().1);
        assert!(testar(&p.join("muitos.tar"), &PADRAO).is_ok());
        assert_eq!(testar(&p.join("muitos.tar"), &Limites { bytes: 10, ..PADRAO }).unwrap_err(), PASSOU);
        let _ = fs::remove_dir_all(&p);
    }

    #[test]
    #[ignore = "usa o tar do sistema; roda no job do exe"]
    fn compacta_em_temporario_e_publica_sem_sobrescrever() {
        let _s = serie();
        let p = pasta("compactar");
        fs::create_dir_all(p.join("Obra")).unwrap();
        fs::write(p.join("Obra").join("planta.txt"), "x".repeat(5000)).unwrap();
        fs::write(p.join("Obra.tar"), b"de outra pessoa").unwrap();
        let alvo = compactar(&p.join("Obra"), &p, "Obra.tar", "ustar", &PADRAO).unwrap();
        assert_eq!(alvo, p.join("Obra (2).tar"));
        assert_eq!(fs::read(p.join("Obra.tar")).unwrap(), b"de outra pessoa");
        assert!(testar(&alvo, &PADRAO).is_ok());
        assert!(compactar(&p.join("Obra"), &p, "Obra.tar", "ustar", &Limites { bytes: 100, ..PADRAO }).is_err());
        assert_eq!(so(&p), ["Obra", "Obra (2).tar", "Obra.tar"], "o temporário da que falhou foi apagado");
        let _ = fs::remove_dir_all(&p);
    }
}
