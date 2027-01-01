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

/// O registro do Windows (HKCU) visto pelo menu; uma versão em memória testa a lógica com falhas no meio.
pub trait Registro {
    fn ler(&self, chave: &str, nome: &str) -> Option<String>;
    fn gravar(&mut self, chave: &str, nome: &str, valor: &str) -> Result<(), String>;
    fn apagar(&mut self, chave: &str) -> Result<(), String>;
}

/// O que há numa chave do menu: rótulo, ícone e comando (ou nada).
type Foto = Option<(String, Option<String>, Option<String>)>;

fn foto(reg: &impl Registro, c: &str) -> Foto {
    let rotulo = reg.ler(c, "");
    let comando = reg.ler(&format!(r"{c}\command"), "");
    if rotulo.is_none() && comando.is_none() && reg.ler(c, "Icon").is_none() {
        return None;
    }
    Some((rotulo.unwrap_or_default(), reg.ler(c, "Icon"), comando))
}

/// Uma entrada é do NordTool quando tem o nosso rótulo e um comando com `--compactado "%1"` (de qualquer versão).
fn e_nossa(f: &Foto) -> bool {
    matches!(f, Some((r, _, Some(c))) if r == ROTULO && c.ends_with(&format!("{ARG_COMPACTADO} \"%1\"")))
}

fn comando(exe: &str) -> String {
    format!("\"{exe}\" {ARG_COMPACTADO} \"%1\"")
}

fn repor(reg: &mut impl Registro, c: &str, f: &Foto) {
    let _ = reg.apagar(c);
    if let Some((rotulo, icone, cmd)) = f {
        let _ = reg.gravar(c, "", rotulo);
        if let Some(i) = icone {
            let _ = reg.gravar(c, "Icon", i);
        }
        if let Some(x) = cmd {
            let _ = reg.gravar(&format!(r"{c}\command"), "", x);
        }
    }
}

/// Ligado só quando todas as chaves apontam para este exe; desligado quando nenhuma chave nossa existe.
pub fn menu_ligado_em(reg: &impl Registro, exe: &str) -> bool {
    chaves().iter().all(|c| matches!(foto(reg, c), Some((r, _, Some(x))) if r == ROTULO && x == comando(exe)))
}

/// Liga ou desliga o menu em todas as chaves, do jeito que for, sem mexer em entrada de outro programa. Ligar
/// recusa antes de gravar se alguma chave com o nosso nome não for nossa. Se algo falhar no meio, volta cada chave
/// já mexida ao que era (compensação), e o menu fica como estava.
pub fn definir_menu_em(reg: &mut impl Registro, exe: &str, ligar: bool) -> Result<(), String> {
    let fotos: Vec<(String, Foto)> = chaves().into_iter().map(|c| { let f = foto(reg, &c); (c, f) }).collect();
    if ligar && fotos.iter().any(|(_, f)| f.is_some() && !e_nossa(f)) {
        return Err("já existe uma entrada com o mesmo nome de outro programa no menu do Windows; nada foi mudado".into());
    }
    let mut mexidas: Vec<&(String, Foto)> = Vec::new();
    for item in &fotos {
        let (c, f) = item;
        if !ligar && !e_nossa(f) {
            continue; // desligar não mexe no que não é nosso
        }
        mexidas.push(item);
        let feito = if ligar {
            reg.gravar(c, "", ROTULO)
                .and_then(|_| reg.gravar(c, "Icon", &format!("\"{exe}\",0")))
                .and_then(|_| reg.gravar(&format!(r"{c}\command"), "", &comando(exe)))
        } else {
            reg.apagar(c)
        };
        if let Err(e) = feito {
            for (c, f) in mexidas.iter().rev().map(|m| (&m.0, &m.1)) {
                repor(reg, c, f);
            }
            return Err(e);
        }
    }
    Ok(())
}

#[cfg(windows)]
mod registro {
    use std::{ffi::OsStr, os::windows::ffi::OsStrExt, ptr::null};
    use windows_sys::Win32::{
        System::Registry::{RegDeleteTreeW, RegGetValueW, RegSetKeyValueW, HKEY_CURRENT_USER, REG_SZ, RRF_RT_REG_SZ},
        UI::Shell::{SHChangeNotify, SHCNE_ASSOCCHANGED, SHCNF_IDLIST},
    };

    fn largo(s: &str) -> Vec<u16> {
        OsStr::new(s).encode_wide().chain(Some(0)).collect()
    }

    pub struct Hkcu;

    impl super::Registro for Hkcu {
        fn ler(&self, chave: &str, nome: &str) -> Option<String> {
            let (c, n) = (largo(chave), largo(nome));
            let pn = if nome.is_empty() { null() } else { n.as_ptr() };
            let mut bytes = 0u32;
            // SAFETY: primeira chamada só mede; vetores terminados em zero vivem até o fim.
            if unsafe { RegGetValueW(HKEY_CURRENT_USER, c.as_ptr(), pn, RRF_RT_REG_SZ, std::ptr::null_mut(), std::ptr::null_mut(), &mut bytes) } != 0 {
                return None;
            }
            let mut buf = vec![0u16; (bytes as usize).div_ceil(2) + 1];
            let mut tam = (buf.len() * 2) as u32;
            // SAFETY: `buf` tem `tam` bytes.
            if unsafe { RegGetValueW(HKEY_CURRENT_USER, c.as_ptr(), pn, RRF_RT_REG_SZ, std::ptr::null_mut(), buf.as_mut_ptr().cast(), &mut tam) } != 0 {
                return None;
            }
            let fim = buf.iter().position(|&x| x == 0).unwrap_or(buf.len());
            Some(String::from_utf16_lossy(&buf[..fim]))
        }

        fn gravar(&mut self, chave: &str, nome: &str, valor: &str) -> Result<(), String> {
            let (c, v) = (largo(chave), largo(valor));
            let n = (!nome.is_empty()).then(|| largo(nome));
            let pn = n.as_ref().map_or(null(), |x| x.as_ptr());
            // SAFETY: vetores terminados em zero que vivem até o fim da chamada; tamanho em bytes com o zero final.
            let r = unsafe { RegSetKeyValueW(HKEY_CURRENT_USER, c.as_ptr(), pn, REG_SZ, v.as_ptr().cast(), (v.len() * 2) as u32) };
            if r == 0 { Ok(()) } else { Err("o Windows não deixou gravar o menu de contexto".into()) }
        }

        fn apagar(&mut self, chave: &str) -> Result<(), String> {
            let c = largo(chave);
            // SAFETY: vetor terminado em zero que vive até o fim da chamada.
            let r = unsafe { RegDeleteTreeW(HKEY_CURRENT_USER, c.as_ptr()) };
            // 2 = a chave não existia, o que já é o que se quer.
            if r == 0 || r == 2 { Ok(()) } else { Err("o Windows não deixou tirar o menu de contexto".into()) }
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
pub fn menu_ligado() -> bool {
    exe_atual().is_ok_and(|exe| menu_ligado_em(&registro::Hkcu, &exe))
}

/// Liga ou desliga "Abrir com o NordTool" no menu de contexto dos compactados.
#[cfg(windows)]
pub fn definir_menu(ligar: bool) -> Result<(), String> {
    crate::explorador_acoes::exigir_escrita_segura()?;
    let feito = definir_menu_em(&mut registro::Hkcu, &exe_atual()?, ligar);
    registro::avisar();
    feito
}

#[cfg(not(windows))]
pub fn menu_ligado() -> bool {
    false
}

#[cfg(not(windows))]
pub fn definir_menu(_ligar: bool) -> Result<(), String> {
    Err("o menu de contexto só existe no Windows".into())
}

#[tauri::command]
pub fn compactados_menu_ligado() -> bool {
    menu_ligado()
}

/// Liga ou desliga o menu de contexto (permissão `sistema.alterar`); desfazer volta como estava.
#[tauri::command]
pub fn compactados_menu(app: AppHandle, ligar: bool) -> Result<Entrada, String> {
    crate::explorador_acoes::exigir_escrita_segura()?;
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "sistema.alterar")?;
    let anterior = menu_ligado();
    definir_menu(ligar)?;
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
        }
        assert_eq!(compactar(&obra, "zip", &pastas).unwrap(), raiz.join("Obra (2).zip"), "não sobrescreve");
        let ruim = raiz.join("ruim.zip");
        fs::write(&ruim, "PK não é zip").unwrap();
        assert!(testar(&ruim.to_string_lossy(), &pastas).is_err());
        let _ = fs::remove_dir_all(&raiz);
    }

    /// Registro em memória que falha na escrita número `falhar_em` (contando gravar e apagar).
    #[derive(Default)]
    struct Memoria {
        v: std::collections::BTreeMap<(String, String), String>,
        escritas: usize,
        falhar_em: Option<usize>,
    }

    impl Memoria {
        fn conta(&mut self) -> Result<(), String> {
            self.escritas += 1;
            if Some(self.escritas) == self.falhar_em { Err("falha simulada".into()) } else { Ok(()) }
        }
    }

    impl Registro for Memoria {
        fn ler(&self, chave: &str, nome: &str) -> Option<String> {
            self.v.get(&(chave.to_string(), nome.to_string())).cloned()
        }
        fn gravar(&mut self, chave: &str, nome: &str, valor: &str) -> Result<(), String> {
            self.conta()?;
            self.v.insert((chave.to_string(), nome.to_string()), valor.to_string());
            Ok(())
        }
        fn apagar(&mut self, chave: &str) -> Result<(), String> {
            self.conta()?;
            self.v.retain(|(c, _), _| c != chave && !c.starts_with(&format!("{chave}\\")));
            Ok(())
        }
    }

    const EXE: &str = r"C:\Programas\NordTool\nordtool.exe";

    #[test]
    fn menu_liga_desliga_e_compensa_falha_no_meio() {
        let mut r = Memoria::default();
        definir_menu_em(&mut r, EXE, true).unwrap();
        assert!(menu_ligado_em(&r, EXE));
        let ligado = r.v.clone();
        definir_menu_em(&mut r, EXE, true).unwrap();
        assert_eq!(r.v, ligado, "ligar de novo não muda nada");

        let mut r = Memoria { falhar_em: Some(14), ..Default::default() };
        assert!(definir_menu_em(&mut r, EXE, true).is_err());
        assert!(r.v.is_empty(), "falha no meio de ligar volta tudo ao que era: nada");

        let mut r = Memoria { v: ligado.clone(), falhar_em: Some(5), ..Default::default() };
        assert!(definir_menu_em(&mut r, EXE, false).is_err());
        assert_eq!(r.v, ligado, "falha no meio de desligar recria o que já tinha tirado");
        r.falhar_em = None;
        definir_menu_em(&mut r, EXE, false).unwrap();
        assert!(r.v.is_empty() && !menu_ligado_em(&r, EXE));
    }

    #[test]
    fn menu_nao_mexe_em_entrada_de_outro_programa() {
        let alheia = chaves()[3].clone();
        let mut r = Memoria::default();
        r.v.insert((alheia.clone(), String::new()), "Outro programa".into());
        r.v.insert((format!(r"{alheia}\command"), String::new()), "outro.exe %1".into());
        let antes = r.v.clone();
        assert!(definir_menu_em(&mut r, EXE, true).unwrap_err().contains("outro programa"));
        assert_eq!(r.v, antes, "ligar recusa sem gravar nada");
        assert!(!menu_ligado_em(&r, EXE));
        // Uma versão antiga do NordTool em outra pasta é nossa: ligar atualiza, desligar tira, e a alheia fica.
        let velha = chaves()[0].clone();
        r.v.insert((velha.clone(), String::new()), ROTULO.into());
        r.v.insert((format!(r"{velha}\command"), String::new()), comando(r"D:\velho\nordtool.exe"));
        definir_menu_em(&mut r, EXE, false).unwrap();
        assert_eq!(r.v, antes, "desligar tira só o que é do NordTool");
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
