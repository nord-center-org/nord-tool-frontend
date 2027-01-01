//! Arquivos compactados (SPEC-40 E020), parte 1: ver o conteúdo e extrair ZIP, 7z, RAR e TAR pelo explorador, com o
//! `tar.exe` que já vem no Windows (libarchive; o Windows 11 atual abre também 7z e RAR). Nada é baixado nem instalado.
//! A extração vai para uma pasta nova ao lado do arquivo, nunca por cima de nada, e pode ser desfeita pelo registro.
//! E021, parte 1: compactar em ZIP ou 7z (sem senha) e testar o arquivo, com o mesmo tar.
//! Todo uso do tar passa por `tar_seguro` (limites de saída, bytes, itens e tempo, pasta temporária própria e
//! publicação sem sobrescrever), correção de segurança das revisões do Bento no #568 e no #571.
//! Parte 2: "Abrir com o NordTool" no menu de contexto do Windows (só na conta da pessoa, HKCU), que abre o arquivo no
//! explorador do NordTool; nada é extraído sem a pessoa apertar Extrair.

use std::{
    path::{Path, PathBuf},
    sync::Mutex,
};

use serde::Serialize;
use tauri::{AppHandle, Manager};

use crate::{
    explorador_acoes::{agir, caminho_simples, conferir_item, marca_de, nome_de, texto},
    tar_seguro::{self, LISTAR, PADRAO},
    bandeja,
    ponte::{self, Desfazer, Entrada},
};

pub const MODULO: &str = "compactados";
pub const EXTENSOES: [&str; 11] = ["zip", "7z", "rar", "tar", "gz", "tgz", "bz2", "tbz2", "xz", "txz", "cab"];
pub const MAX_NOMES: usize = 2000;

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Conteudo {
    pub nomes: Vec<String>,
    pub cortado: bool,
}

pub fn e_compactado(caminho: &Path) -> bool {
    caminho.extension().and_then(|e| e.to_str()).is_some_and(|e| EXTENSOES.contains(&e.to_lowercase().as_str()))
}

fn conferir_compactado(caminho: &str, pastas: &[PathBuf]) -> Result<PathBuf, String> {
    let real = crate::arquivos::conferir_arquivo(caminho, pastas)?;
    if !e_compactado(&real) {
        return Err("isso não é um arquivo compactado que o NordTool abre".into());
    }
    Ok(real)
}

/// Os nomes de dentro do arquivo, até 2.000, lidos com teto de saída e de tempo, sem abrir nada no disco.
pub fn listar(caminho: &str, pastas: &[PathBuf]) -> Result<Conteudo, String> {
    let real = conferir_compactado(caminho, pastas)?;
    let erro = "o Windows não conseguiu abrir este arquivo: formato que esta versão do Windows não abre, arquivo com senha ou estragado";
    let (saida, cortada) = tar_seguro::rodar(&["-tf", &caminho_simples(&real)], &LISTAR, true, None, erro)?;
    let mut nomes: Vec<String> = saida.lines().filter(|l| !l.is_empty()).map(str::to_string).collect();
    if cortada {
        nomes.pop(); // a última linha pode ter vindo pela metade
    }
    let cortado = cortada || nomes.len() > MAX_NOMES;
    nomes.truncate(MAX_NOMES);
    Ok(Conteudo { nomes, cortado })
}

/// O nome da pasta da extração: "Projeto.zip" vira "Projeto", "obra.tar.gz" vira "obra".
pub fn nome_da_pasta(arquivo: &Path) -> String {
    let mut nome = arquivo.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default();
    while let Some((base, ext)) = nome.rsplit_once('.') {
        if base.is_empty() || !EXTENSOES.contains(&ext.to_lowercase().as_str()) {
            break;
        }
        nome = base.to_string();
    }
    if nome.is_empty() { "Extraído".into() } else { nome }
}

/// Extrai numa pasta nova ao lado do arquivo, com as conferências de `tar_seguro::extrair`.
pub fn extrair(caminho: &str, pastas: &[PathBuf]) -> Result<PathBuf, String> {
    let real = conferir_compactado(caminho, pastas)?;
    let pai = real.parent().ok_or("arquivo sem pasta")?;
    tar_seguro::extrair(&real, pai, &nome_da_pasta(&real), &PADRAO)
}

/// Mostra o que tem dentro do arquivo compactado (permissão `arq.ler`).
#[tauri::command]
pub async fn compactados_listar(app: AppHandle, caminho: String) -> Result<Conteudo, String> {
    // Também pausa a listagem: a saída do extrator ainda não tem limite de memória.
    crate::explorador_acoes::exigir_escrita_segura()?;
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    crate::ponte::exigir(&crate::ponte::CATALOGO, &pasta, MODULO, "arq.ler")?;
    tauri::async_runtime::spawn_blocking(move || listar(&caminho, &crate::arquivos::pastas_da_pessoa())).await.map_err(|e| e.to_string())?
}

/// Extrai numa pasta nova ao lado (permissão `arq.escrever`); desfazer manda a pasta extraída para a lixeira.
#[tauri::command]
pub async fn compactados_extrair(app: AppHandle, caminho: String) -> Result<Entrada, String> {
    agir(&app, MODULO, "arq.escrever", move |p| extrair(&caminho, p), |alvo| {
        (format!("Extraiu para a pasta {}", nome_de(&alvo).unwrap_or_default()), Some(Desfazer::Copia { marca: marca_de(&alvo), caminho: texto(&alvo) }))
    })
    .await
}

/// Formatos que o tar do Windows escreve (E021, parte 1): o nome do formato para o tar e a extensão do arquivo.
pub fn conferir_formato(formato: &str) -> Result<(&'static str, &'static str), String> {
    match formato {
        "zip" => Ok(("zip", "zip")),
        "7z" => Ok(("7zip", "7z")),
        _ => Err("formato inválido: use zip ou 7z".into()),
    }
}

/// Compacta um arquivo ou pasta num ZIP ou 7z novo ao lado dele, sem senha, por `tar_seguro::compactar`.
pub fn compactar(caminho: &str, formato: &str, pastas: &[PathBuf]) -> Result<PathBuf, String> {
    let (fmt, ext) = conferir_formato(formato)?;
    let item = conferir_item(caminho, pastas)?;
    let pai = item.parent().ok_or("item sem pasta")?;
    tar_seguro::compactar(&item, pai, &format!("{}.{ext}", nome_de(&item)?), fmt, &PADRAO)
}

/// Testa o arquivo lendo tudo, com teto de bytes e de tempo, sem gravar nada; devolve quantos itens tem.
pub fn testar(caminho: &str, pastas: &[PathBuf]) -> Result<usize, String> {
    let conteudo = listar(caminho, pastas)?;
    tar_seguro::testar(&conferir_compactado(caminho, pastas)?, &PADRAO)?;
    Ok(conteudo.nomes.len())
}

/// Compacta em ZIP ou 7z (permissão `arq.escrever`); desfazer manda o arquivo novo para a lixeira.
#[tauri::command]
pub async fn compactados_compactar(app: AppHandle, caminho: String, formato: String) -> Result<Entrada, String> {
    agir(&app, MODULO, "arq.escrever", move |p| compactar(&caminho, &formato, p), |alvo| {
        (format!("Compactou em {}", nome_de(&alvo).unwrap_or_default()), Some(Desfazer::Copia { marca: marca_de(&alvo), caminho: texto(&alvo) }))
    })
    .await
}

/// Para o que o extrator estiver fazendo (listar, extrair, compactar ou testar). Não grava nada.
#[tauri::command]
pub fn compactados_parar() {
    tar_seguro::parar_tudo();
}

/// Testa um arquivo compactado (permissão `arq.ler`) e diz se está íntegro.
#[tauri::command]
pub async fn compactados_testar(app: AppHandle, caminho: String) -> Result<String, String> {
    crate::explorador_acoes::exigir_escrita_segura()?;
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "arq.ler")?;
    let n = tauri::async_runtime::spawn_blocking(move || testar(&caminho, &crate::arquivos::pastas_da_pessoa())).await.map_err(|e| e.to_string())??;
    Ok(if n >= MAX_NOMES { format!("O arquivo está íntegro (mais de {MAX_NOMES} itens).") } else { format!("O arquivo está íntegro ({n} itens).") })
}

/// Argumento que o menu de contexto passa ao exe, seguido do caminho do arquivo.
pub const ARG_COMPACTADO: &str = "--compactado";
const EVENTO: &str = "window.dispatchEvent(new Event('nordtool:compactado'))";
const VERBO: &str = "NordTool.Abrir";
const ROTULO: &str = "Abrir com o NordTool";

/// Um pedido do menu de contexto: o caminho completo e conferido do arquivo e um número único, para a tela usar
/// uma vez só e na aba certa.
#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Pedido {
    pub id: u64,
    pub caminho: String,
}

static PENDENTE: Mutex<Option<Pedido>> = Mutex::new(None);
static PEDIDOS: std::sync::atomic::AtomicU64 = std::sync::atomic::AtomicU64::new(0);

/// O caminho que veio depois de `--compactado`, se veio e é de um compactado.
pub fn caminho_pedido(args: &[String]) -> Option<String> {
    let i = args.iter().position(|a| a == ARG_COMPACTADO)?;
    args.get(i + 1).filter(|c| e_compactado(Path::new(c.as_str()))).cloned()
}

/// O pedido conferido: o arquivo existe, é um compactado e está dentro das pastas da pessoa; vai o caminho canônico.
pub fn conferir_pedido(args: &[String], pastas: &[PathBuf]) -> Option<Pedido> {
    let real = conferir_compactado(&caminho_pedido(args)?, pastas).ok()?;
    Some(Pedido { id: PEDIDOS.fetch_add(1, std::sync::atomic::Ordering::SeqCst) + 1, caminho: texto(&real) })
}

/// Na abertura e quando o exe é aberto de novo: guarda o pedido conferido e avisa a tela, que o abre no explorador.
pub fn pedido(app: &AppHandle, args: &[String]) {
    if crate::explorador_acoes::exigir_escrita_segura().is_err() { return; }
    if let Some(p) = conferir_pedido(args, &crate::arquivos::pastas_da_pessoa()) {
        *PENDENTE.lock().unwrap_or_else(|e| e.into_inner()) = Some(p);
        bandeja::mostrar(app);
        if let Some(j) = app.get_webview_window(bandeja::JANELA) {
            let _ = j.eval(EVENTO);
        }
    }
}

/// O pedido do menu de contexto, uma vez só (a tela pergunta ao abrir e quando recebe o aviso).
#[tauri::command]
pub fn compactados_pendente() -> Option<Pedido> {
    PENDENTE.lock().unwrap_or_else(|e| e.into_inner()).take()
}

/// As chaves do menu de contexto, uma por extensão, na parte da conta da pessoa (sem administrador).
pub fn chaves() -> Vec<String> {
    EXTENSOES.iter().map(|e| format!(r"Software\Classes\SystemFileAssociations\.{e}\shell\{VERBO}")).collect()
}

/// O registro do Windows (HKCU) visto pelo menu; uma versão em memória testa a lógica com falhas no meio. `ler`
/// só devolve `Ok(None)` quando o valor não existe: acesso negado ou tipo errado é erro, e o menu falha fechado.
pub trait Registro {
    fn ler(&self, chave: &str, nome: &str) -> Result<Option<String>, String>;
    fn gravar(&mut self, chave: &str, nome: &str, valor: &str) -> Result<(), String>;
    /// Apaga um valor; ausente já é o que se quer.
    fn apagar_valor(&mut self, chave: &str, nome: &str) -> Result<(), String>;
    /// Apaga a chave só se ela não tiver mais nenhum valor nem subchave; ausente já é o que se quer.
    fn apagar_se_vazia(&mut self, chave: &str) -> Result<(), String>;
}

/// Os valores que o NordTool grava em cada chave: (subchave relativa, nome do valor). Só estes são lidos, gravados
/// e apagados; o que mais houver na chave fica como está.
const VALORES: [(&str, &str); 4] = [("", ""), ("", "Icon"), ("", MARCADOR), (r"\command", "")];
const MARCADOR: &str = "NordTool.Instalacao";
pub const PARCIAL: &str = "o menu de contexto ficou pela metade e não deu para voltar tudo ao que era";

/// Os nossos quatro valores numa chave, como estavam.
type Foto = [Option<String>; 4];

fn foto(reg: &impl Registro, c: &str) -> Result<Foto, String> {
    let mut f: Foto = Default::default();
    for (i, (sub, nome)) in VALORES.iter().enumerate() {
        f[i] = reg.ler(&format!("{c}{sub}"), nome)?;
    }
    Ok(f)
}

/// É nossa só se tem o marcador desta instalação; rótulo e comando parecidos não bastam.
fn e_nossa(f: &Foto, instalacao: &str) -> bool {
    f[2].as_deref() == Some(instalacao)
}

fn comando(exe: &str) -> String {
    format!("\"{exe}\" {ARG_COMPACTADO} \"%1\"")
}

fn gravar_foto(reg: &mut impl Registro, c: &str, f: &Foto) -> Result<(), String> {
    for (i, (sub, nome)) in VALORES.iter().enumerate() {
        let chave = format!("{c}{sub}");
        match &f[i] {
            Some(v) => reg.gravar(&chave, nome, v)?,
            None => reg.apagar_valor(&chave, nome)?,
        }
    }
    reg.apagar_se_vazia(&format!(r"{c}\command"))?;
    reg.apagar_se_vazia(c)
}

/// Ligado só quando todas as chaves são desta instalação e apontam para este exe.
pub fn menu_ligado_em(reg: &impl Registro, exe: &str, instalacao: &str) -> Result<bool, String> {
    for c in chaves() {
        let f = foto(reg, &c)?;
        if !e_nossa(&f, instalacao) || f[3].as_deref() != Some(comando(exe).as_str()) {
            return Ok(false);
        }
    }
    Ok(true)
}

/// Liga ou desliga o menu em todas as chaves, mexendo só nos nossos quatro valores. Lê tudo antes, e qualquer erro
/// de leitura para sem gravar nada. Ligar recusa se alguma chave tiver valores nossos sem o marcador desta
/// instalação; desligar só mexe nas chaves com o marcador. Se algo falhar no meio, cada chave já mexida volta ao
/// que era; se até isso falhar, o erro diz que ficou pela metade (`PARCIAL`).
pub fn definir_menu_em(reg: &mut impl Registro, exe: &str, instalacao: &str, ligar: bool) -> Result<(), String> {
    let mut fotos = Vec::new();
    for c in chaves() {
        let f = foto(reg, &c)?;
        fotos.push((c, f));
    }
    if ligar && fotos.iter().any(|(_, f)| f.iter().any(Option::is_some) && !e_nossa(f, instalacao)) {
        return Err("já existe uma entrada com o mesmo nome de outro programa ou de outra instalação no menu do Windows; nada foi mudado".into());
    }
    let novo: Foto = [Some(ROTULO.into()), Some(format!("\"{exe}\",0")), Some(instalacao.into()), Some(comando(exe))];
    let mut mexidas = Vec::new();
    for (c, f) in &fotos {
        if !ligar && !e_nossa(f, instalacao) {
            continue;
        }
        mexidas.push((c, f));
        let feito = if ligar { gravar_foto(reg, c, &novo) } else { gravar_foto(reg, c, &Default::default()) };
        if let Err(e) = feito {
            let falhas = mexidas.iter().rev().filter(|(c, f)| gravar_foto(reg, c, f).is_err()).count();
            return Err(if falhas > 0 { format!("{PARCIAL} ({falhas} de {} chaves)", chaves().len()) } else { e });
        }
    }
    Ok(())
}

/// Identidade desta instalação do NordTool, gerada uma vez e guardada na pasta de configuração: é o marcador que
/// prova que uma entrada do menu é nossa.
pub fn instalacao(pasta: &Path) -> Result<String, String> {
    use sha2::{Digest, Sha256};
    let arquivo = pasta.join("menu-instalacao.txt");
    if let Ok(t) = std::fs::read_to_string(&arquivo) {
        if t.trim().len() == 32 {
            return Ok(t.trim().to_string());
        }
    }
    let agora = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map_or(0, |d| d.as_nanos());
    let semente = format!("{}-{agora}-{:?}", std::process::id(), std::env::current_exe().ok());
    let id: String = Sha256::digest(semente.as_bytes()).iter().take(16).map(|b| format!("{b:02x}")).collect();
    std::fs::create_dir_all(pasta).map_err(|e| e.to_string())?;
    std::fs::write(&arquivo, &id).map_err(|_| "não deu para guardar a identidade da instalação".to_string())?;
    Ok(id)
}

#[cfg(windows)]
mod registro {
    use std::{ffi::OsStr, os::windows::ffi::OsStrExt, ptr::null, ptr::null_mut};
    use windows_sys::Win32::{
        System::Registry::{
            RegCloseKey, RegDeleteKeyValueW, RegDeleteKeyW, RegGetValueW, RegOpenKeyExW, RegQueryInfoKeyW, RegSetKeyValueW, HKEY, HKEY_CURRENT_USER, KEY_READ, REG_SZ,
            RRF_RT_REG_SZ,
        },
        UI::Shell::{SHChangeNotify, SHCNE_ASSOCCHANGED, SHCNF_IDLIST},
    };

    const NAO_EXISTE: u32 = 2; // ERROR_FILE_NOT_FOUND

    fn largo(s: &str) -> Vec<u16> {
        OsStr::new(s).encode_wide().chain(Some(0)).collect()
    }

    pub struct Hkcu;

    impl super::Registro for Hkcu {
        fn ler(&self, chave: &str, nome: &str) -> Result<Option<String>, String> {
            let (c, n) = (largo(chave), largo(nome));
            let pn = if nome.is_empty() { null() } else { n.as_ptr() };
            let erro = || "o Windows não deixou ler o menu de contexto; nada foi mudado".to_string();
            let mut bytes = 0u32;
            // SAFETY: primeira chamada só mede; vetores terminados em zero vivem até o fim.
            let r = unsafe { RegGetValueW(HKEY_CURRENT_USER, c.as_ptr(), pn, RRF_RT_REG_SZ, null_mut(), null_mut(), &mut bytes) };
            if r == NAO_EXISTE {
                return Ok(None);
            }
            if r != 0 {
                return Err(erro());
            }
            let mut buf = vec![0u16; (bytes as usize).div_ceil(2) + 1];
            let mut tam = (buf.len() * 2) as u32;
            // SAFETY: `buf` tem `tam` bytes.
            if unsafe { RegGetValueW(HKEY_CURRENT_USER, c.as_ptr(), pn, RRF_RT_REG_SZ, null_mut(), buf.as_mut_ptr().cast(), &mut tam) } != 0 {
                return Err(erro());
            }
            let fim = buf.iter().position(|&x| x == 0).unwrap_or(buf.len());
            Ok(Some(String::from_utf16_lossy(&buf[..fim])))
        }

        fn gravar(&mut self, chave: &str, nome: &str, valor: &str) -> Result<(), String> {
            let (c, v, n) = (largo(chave), largo(valor), largo(nome));
            let pn = if nome.is_empty() { null() } else { n.as_ptr() };
            // SAFETY: vetores terminados em zero que vivem até o fim da chamada; tamanho em bytes com o zero final.
            let r = unsafe { RegSetKeyValueW(HKEY_CURRENT_USER, c.as_ptr(), pn, REG_SZ, v.as_ptr().cast(), (v.len() * 2) as u32) };
            if r == 0 { Ok(()) } else { Err("o Windows não deixou gravar o menu de contexto".into()) }
        }

        fn apagar_valor(&mut self, chave: &str, nome: &str) -> Result<(), String> {
            let (c, n) = (largo(chave), largo(nome));
            let pn = if nome.is_empty() { null() } else { n.as_ptr() };
            // SAFETY: vetores terminados em zero que vivem até o fim da chamada.
            let r = unsafe { RegDeleteKeyValueW(HKEY_CURRENT_USER, c.as_ptr(), pn) };
            if r == 0 || r == NAO_EXISTE { Ok(()) } else { Err("o Windows não deixou tirar o menu de contexto".into()) }
        }

        fn apagar_se_vazia(&mut self, chave: &str) -> Result<(), String> {
            let c = largo(chave);
            let mut h: HKEY = null_mut();
            // SAFETY: abre só para ler a contagem; `h` é fechado logo depois.
            let r = unsafe { RegOpenKeyExW(HKEY_CURRENT_USER, c.as_ptr(), 0, KEY_READ, &mut h) };
            if r == NAO_EXISTE {
                return Ok(());
            }
            if r != 0 {
                return Err("o Windows não deixou conferir o menu de contexto".into());
            }
            let (mut subchaves, mut valores) = (0u32, 0u32);
            // SAFETY: só os contadores pedidos; os outros ponteiros de saída nulos são aceitos.
            let r = unsafe {
                RegQueryInfoKeyW(h, null_mut(), null_mut(), null(), &mut subchaves, null_mut(), null_mut(), &mut valores, null_mut(), null_mut(), null_mut(), null_mut())
            };
            // SAFETY: `h` foi aberto acima.
            unsafe { RegCloseKey(h) };
            if r != 0 {
                return Err("o Windows não deixou conferir o menu de contexto".into());
            }
            if subchaves > 0 || valores > 0 {
                return Ok(()); // tem coisa que não é nossa: a chave fica
            }
            // SAFETY: vetor terminado em zero que vive até o fim da chamada.
            let r = unsafe { RegDeleteKeyW(HKEY_CURRENT_USER, c.as_ptr()) };
            if r == 0 || r == NAO_EXISTE { Ok(()) } else { Err("o Windows não deixou tirar o menu de contexto".into()) }
        }
    }

    /// Avisa o Explorer para ler o menu de novo.
    pub fn avisar() {
        // SAFETY: sem ponteiros de dados.
        unsafe { SHChangeNotify(SHCNE_ASSOCCHANGED as _, SHCNF_IDLIST, null(), null()) };
    }
}

#[cfg(windows)]
fn exe_atual() -> Result<String, String> {
    Ok(caminho_simples(&std::env::current_exe().map_err(|e| e.to_string())?))
}

#[cfg(windows)]
pub fn menu_ligado(pasta: &Path) -> bool {
    matches!((exe_atual(), instalacao(pasta)), (Ok(exe), Ok(id)) if menu_ligado_em(&registro::Hkcu, &exe, &id) == Ok(true))
}

/// Liga ou desliga "Abrir com o NordTool" no menu de contexto dos compactados.
#[cfg(windows)]
pub fn definir_menu(ligar: bool, pasta: &Path) -> Result<(), String> {
    crate::explorador_acoes::exigir_escrita_segura()?;
    let feito = definir_menu_em(&mut registro::Hkcu, &exe_atual()?, &instalacao(pasta)?, ligar);
    registro::avisar();
    feito
}

#[cfg(not(windows))]
pub fn menu_ligado(_pasta: &Path) -> bool {
    false
}

#[cfg(not(windows))]
pub fn definir_menu(_ligar: bool, _pasta: &Path) -> Result<(), String> {
    Err("o menu de contexto só existe no Windows".into())
}

#[tauri::command]
pub fn compactados_menu_ligado(app: AppHandle) -> bool {
    app.path().app_config_dir().is_ok_and(|p| menu_ligado(&p))
}

/// Liga ou desliga o menu de contexto (permissão `sistema.alterar`); desfazer volta como estava. Se ficar pela
/// metade, isso também entra no registro, para a pessoa saber.
#[tauri::command]
pub fn compactados_menu(app: AppHandle, ligar: bool) -> Result<Entrada, String> {
    crate::explorador_acoes::exigir_escrita_segura()?;
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "sistema.alterar")?;
    let anterior = menu_ligado(&pasta);
    if let Err(e) = definir_menu(ligar, &pasta) {
        if e.starts_with(PARCIAL) {
            let _ = ponte::registrar(&pasta, MODULO, "sistema.alterar", format!("O menu de contexto ficou pela metade: {e}"), None);
        }
        return Err(e);
    }
    let resumo = if ligar { "Pôs \"Abrir com o NordTool\" no menu de contexto dos compactados" } else { "Tirou \"Abrir com o NordTool\" do menu de contexto" };
    ponte::registrar(&pasta, MODULO, "sistema.alterar", resumo.into(), Some(Desfazer::Menu { anterior }))
}

#[cfg(test)]
mod testes {
    use super::*;
    use std::fs;

    #[test]
    fn modulo_compactados_tem_as_permissoes_da_e020() {
        let m = crate::ponte::CATALOGO.modulos.get(MODULO).expect("módulo registrado no ponte.json");
        assert_eq!(m.etapa, "E020");
        assert_eq!(m.permissoes, vec!["arq.ler".to_string(), "arq.escrever".to_string(), "arq.lixeira".to_string(), "sistema.alterar".to_string()]);
    }

    #[test]
    fn nome_da_pasta_tira_as_extensoes_de_compactado() {
        assert_eq!(nome_da_pasta(Path::new("Projeto.zip")), "Projeto");
        assert_eq!(nome_da_pasta(Path::new("obra.tar.gz")), "obra");
        assert_eq!(nome_da_pasta(Path::new("v1.2.7z")), "v1.2");
        assert_eq!(nome_da_pasta(Path::new(".zip")), ".zip");
        assert!(e_compactado(Path::new("a.RAR")) && !e_compactado(Path::new("a.dwg")));
    }

    #[test]
    fn formatos_que_o_tar_do_windows_escreve() {
        assert_eq!(conferir_formato("zip"), Ok(("zip", "zip")));
        assert_eq!(conferir_formato("7z"), Ok(("7zip", "7z")));
        assert!(conferir_formato("rar").is_err(), "RAR não se cria");
    }

    #[test]
    #[cfg(windows)]
    #[ignore = "usa o tar do Windows; roda no job do exe"]
    fn compacta_em_zip_e_7z_e_testa() {
        let _s = tar_seguro::testes::serie();
        let raiz = std::env::temp_dir().join(format!("nordtool-compactar-{}", std::process::id()));
        let _ = fs::remove_dir_all(&raiz);
        fs::create_dir_all(raiz.join("Obra").join("Next")).unwrap();
        fs::write(raiz.join("Obra").join("Next").join("planta.txt"), "x".repeat(5000)).unwrap();
        let raiz = fs::canonicalize(&raiz).unwrap();
        let pastas = [raiz.clone()];
        let obra = raiz.join("Obra").to_string_lossy().into_owned();
        for formato in ["zip", "7z"] {
            let alvo = compactar(&obra, formato, &pastas).unwrap();
            assert_eq!(alvo, raiz.join(format!("Obra.{formato}")));
            assert!(testar(&alvo.to_string_lossy(), &pastas).unwrap() >= 2);
            // Extrai pela cópia travada, lida pela entrada padrão (o 7z precisa voltar no arquivo).
            let pasta = extrair(&alvo.to_string_lossy(), &pastas).unwrap();
            assert_eq!(fs::read(pasta.join("Obra").join("Next").join("planta.txt")).unwrap(), "x".repeat(5000).as_bytes());
            fs::remove_dir_all(&pasta).unwrap();
        }
        assert_eq!(compactar(&obra, "zip", &pastas).unwrap(), raiz.join("Obra (2).zip"), "não sobrescreve");
        let ruim = raiz.join("ruim.zip");
        fs::write(&ruim, "PK não é zip").unwrap();
        assert!(testar(&ruim.to_string_lossy(), &pastas).is_err());
        let _ = fs::remove_dir_all(&raiz);
    }

    /// Registro em memória: valores por (chave, nome). `falhar_desde`: a partir da escrita número N, toda escrita falha (para testar a compensação falhando também).
    #[derive(Default)]
    struct Memoria {
        v: std::collections::BTreeMap<(String, String), String>,
        negadas: std::collections::BTreeSet<String>,
        escritas: usize,
        falhar_em: Option<usize>,
        falhar_desde: Option<usize>,
    }

    impl Memoria {
        fn conta(&mut self) -> Result<(), String> {
            self.escritas += 1;
            let falha = Some(self.escritas) == self.falhar_em || self.falhar_desde.is_some_and(|n| self.escritas >= n);
            if falha { Err("falha simulada".into()) } else { Ok(()) }
        }
    }

    impl Registro for Memoria {
        fn ler(&self, chave: &str, nome: &str) -> Result<Option<String>, String> {
            if self.negadas.contains(chave) {
                return Err("acesso negado".into());
            }
            Ok(self.v.get(&(chave.to_string(), nome.to_string())).cloned())
        }
        fn gravar(&mut self, chave: &str, nome: &str, valor: &str) -> Result<(), String> {
            self.conta()?;
            self.v.insert((chave.to_string(), nome.to_string()), valor.to_string());
            Ok(())
        }
        fn apagar_valor(&mut self, chave: &str, nome: &str) -> Result<(), String> {
            self.conta().map(|_| drop(self.v.remove(&(chave.to_string(), nome.to_string()))))
        }
        fn apagar_se_vazia(&mut self, _chave: &str) -> Result<(), String> {
            self.conta()
        }
    }

    const EXE: &str = r"C:\Programas\NordTool\nordtool.exe";
    const EU: &str = "0123456789abcdef0123456789abcdef";

    #[test]
    fn menu_liga_desliga_e_compensa_falha_no_meio() {
        let mut r = Memoria::default();
        definir_menu_em(&mut r, EXE, EU, true).unwrap();
        assert_eq!(menu_ligado_em(&r, EXE, EU), Ok(true));
        let ligado = r.v.clone();
        definir_menu_em(&mut r, EXE, EU, true).unwrap();
        assert_eq!(r.v, ligado, "ligar de novo não muda nada");

        let mut r = Memoria { falhar_em: Some(20), ..Default::default() };
        assert!(definir_menu_em(&mut r, EXE, EU, true).is_err());
        assert!(r.v.is_empty(), "falha no meio de ligar volta tudo ao que era: nada");

        let mut r = Memoria { v: ligado.clone(), falhar_em: Some(8), ..Default::default() };
        assert!(definir_menu_em(&mut r, EXE, EU, false).is_err());
        assert_eq!(r.v, ligado, "falha no meio de desligar recria o que já tinha tirado");
        r.falhar_em = None;
        definir_menu_em(&mut r, EXE, EU, false).unwrap();
        assert!(r.v.is_empty());
        assert_eq!(menu_ligado_em(&r, EXE, EU), Ok(false));
    }

    #[test]
    fn menu_avisa_quando_nem_a_compensacao_deu_certo() {
        let mut r = Memoria { falhar_desde: Some(20), ..Default::default() };
        let e = definir_menu_em(&mut r, EXE, EU, true).unwrap_err();
        assert!(e.starts_with(PARCIAL), "{e}");
    }

    #[test]
    fn menu_falha_fechado_e_nao_mexe_no_que_nao_e_seu() {
        // Leitura negada numa chave: nada é gravado.
        let mut r = Memoria::default();
        r.negadas.insert(chaves()[5].clone());
        assert!(definir_menu_em(&mut r, EXE, EU, true).is_err());
        assert!(r.v.is_empty() && r.escritas == 0);

        // Comando alheio com o mesmo rótulo e o mesmo sufixo, sem o nosso marcador: ligar recusa, desligar não mexe.
        let alheia = chaves()[3].clone();
        let mut r = Memoria::default();
        r.v.insert((alheia.clone(), String::new()), ROTULO.into());
        r.v.insert((format!(r"{alheia}\command"), String::new()), comando(r"C:\outro\falso.exe"));
        let antes = r.v.clone();
        assert!(definir_menu_em(&mut r, EXE, EU, true).unwrap_err().contains("outro programa"));
        assert_eq!(r.v, antes);
        definir_menu_em(&mut r, EXE, EU, false).unwrap();
        assert_eq!(r.v, antes, "desligar não tira o que não tem o nosso marcador");

        // Chave nossa com um valor extra de outro programa: desligar tira só os nossos valores.
        let mut r = Memoria::default();
        definir_menu_em(&mut r, EXE, EU, true).unwrap();
        let c = chaves()[0].clone();
        r.v.insert((c.clone(), "Extra".into()), "de outro".into());
        r.v.insert((format!(r"{c}\outra"), String::new()), "subchave de outro".into());
        definir_menu_em(&mut r, EXE, EU, false).unwrap();
        let sobrou: Vec<_> = r.v.keys().cloned().collect();
        assert_eq!(sobrou, vec![(c.clone(), "Extra".to_string()), (format!(r"{c}\outra"), String::new())]);
    }

    #[test]
    fn identidade_da_instalacao_e_estavel() {
        let p = std::env::temp_dir().join(format!("nordtool-instalacao-{}", std::process::id()));
        let a = instalacao(&p).unwrap();
        assert!(a.len() == 32 && instalacao(&p).unwrap() == a);
        let _ = fs::remove_dir_all(&p);
    }

    #[test]
    fn pedido_conferido_vai_com_caminho_canonico_e_numero_unico() {
        let raiz = std::env::temp_dir().join(format!("nordtool-pedido-{}", std::process::id()));
        let _ = fs::remove_dir_all(&raiz);
        fs::create_dir_all(raiz.join("Obras")).unwrap();
        fs::write(raiz.join("Obras").join("Projeto.zip"), b"PK").unwrap();
        fs::write(raiz.join("fora.zip"), b"PK").unwrap();
        let raiz = fs::canonicalize(&raiz).unwrap();
        let pastas = [raiz.join("Obras")];
        let a = |c: &Path| vec!["nordtool.exe".to_string(), "--compactado".into(), c.to_string_lossy().into_owned()];
        let torto = raiz.join("Obras").join(".").join("Projeto.zip");
        let p1 = conferir_pedido(&a(&torto), &pastas).unwrap();
        assert_eq!(p1.caminho, texto(&raiz.join("Obras").join("Projeto.zip")));
        let p2 = conferir_pedido(&a(&torto), &pastas).unwrap();
        assert_ne!(p1.id, p2.id);
        assert!(conferir_pedido(&a(&raiz.join("fora.zip")), &pastas).is_none(), "fora das pastas da pessoa");
        assert!(conferir_pedido(&a(&raiz.join("Obras").join("sumiu.zip")), &pastas).is_none());
        let _ = fs::remove_dir_all(&raiz);
    }

    #[test]
    fn pedido_do_menu_de_contexto() {
        let a = |v: &[&str]| v.iter().map(|s| s.to_string()).collect::<Vec<_>>();
        assert_eq!(caminho_pedido(&a(&["nordtool.exe", "--compactado", r"C:\Obras\Projeto.zip"])), Some(r"C:\Obras\Projeto.zip".into()));
        assert_eq!(caminho_pedido(&a(&["nordtool.exe", "--compactado", r"C:\virus.exe"])), None);
        assert_eq!(caminho_pedido(&a(&["nordtool.exe", "--compactado"])), None);
        assert_eq!(caminho_pedido(&a(&["nordtool.exe"])), None);
        assert_eq!(chaves()[0], r"Software\Classes\SystemFileAssociations\.zip\shell\NordTool.Abrir");
        assert_eq!(chaves().len(), EXTENSOES.len());
    }

    #[test]
    #[ignore = "usa o tar do sistema; roda no job do exe"]
    fn lista_e_extrai_numa_pasta_nova() {
        let _s = tar_seguro::testes::serie();
        let raiz = std::env::temp_dir().join(format!("nordtool-compactados-{}", std::process::id()));
        let _ = fs::remove_dir_all(&raiz);
        fs::create_dir_all(raiz.join("fonte")).unwrap();
        fs::write(raiz.join("fonte").join("planta.txt"), "x").unwrap();
        let raiz = fs::canonicalize(&raiz).unwrap();
        let arq = raiz.join("obra.tar");
        let ok = tar_seguro::tar().args(["-cf", &caminho_simples(&arq), "-C", &caminho_simples(&raiz.join("fonte")), "planta.txt"]).status().unwrap();
        assert!(ok.success());
        let pastas = [raiz.clone()];
        assert_eq!(listar(&arq.to_string_lossy(), &pastas).unwrap().nomes, vec!["planta.txt".to_string()]);
        fs::create_dir(raiz.join("obra")).unwrap();
        let alvo = extrair(&arq.to_string_lossy(), &pastas).unwrap();
        assert_eq!(alvo, raiz.join("obra (2)"), "não usa a pasta que já existe");
        assert!(alvo.join("planta.txt").is_file());
        fs::write(raiz.join("ruim.zip"), "não é zip").unwrap();
        assert!(extrair(&raiz.join("ruim.zip").to_string_lossy(), &pastas).is_err());
        assert!(!raiz.join("ruim").exists(), "apaga a pasta nova quando falha");
        let _ = fs::remove_dir_all(&raiz);
    }
}
