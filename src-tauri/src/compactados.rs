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
    tar_seguro::compactar(&item, pai, &format!("{}.{ext}", nome_de(&item)?), fmt, ext, &PADRAO)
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
static PENDENTE: Mutex<Option<String>> = Mutex::new(None);

/// O caminho que veio depois de `--compactado`, se veio e é de um compactado.
pub fn caminho_pedido(args: &[String]) -> Option<String> {
    let i = args.iter().position(|a| a == ARG_COMPACTADO)?;
    args.get(i + 1).filter(|c| e_compactado(Path::new(c.as_str()))).cloned()
}

/// Na abertura e quando o exe é aberto de novo: guarda o arquivo pedido e avisa a tela, que o abre no explorador.
pub fn pedido(app: &AppHandle, args: &[String]) {
    if crate::explorador_acoes::exigir_escrita_segura().is_err() { return; }
    if let Some(c) = caminho_pedido(args) {
        *PENDENTE.lock().unwrap_or_else(|e| e.into_inner()) = Some(c);
        bandeja::mostrar(app);
        if let Some(j) = app.get_webview_window(bandeja::JANELA) {
            let _ = j.eval(EVENTO);
        }
    }
}

/// O arquivo que o menu de contexto pediu, uma vez só (a tela pergunta ao abrir e quando recebe o aviso).
#[tauri::command]
pub fn compactados_pendente() -> Option<String> {
    PENDENTE.lock().unwrap_or_else(|e| e.into_inner()).take()
}

/// As chaves do menu de contexto, uma por extensão, na parte da conta da pessoa (sem administrador).
pub fn chaves() -> Vec<String> {
    EXTENSOES.iter().map(|e| format!(r"Software\Classes\SystemFileAssociations\.{e}\shell\{VERBO}")).collect()
}

#[cfg(windows)]
mod registro {
    use std::{ffi::OsStr, os::windows::ffi::OsStrExt, ptr::null};
    use windows_sys::Win32::{
        System::Registry::{RegDeleteTreeW, RegGetValueW, RegSetKeyValueW, HKEY_CURRENT_USER, REG_SZ, RRF_RT_ANY},
        UI::Shell::{SHChangeNotify, SHCNE_ASSOCCHANGED, SHCNF_IDLIST},
    };

    fn largo(s: &str) -> Vec<u16> {
        OsStr::new(s).encode_wide().chain(Some(0)).collect()
    }

    /// Grava um texto; `nome` vazio é o valor padrão da chave. A chave é criada se não existir.
    pub fn gravar(chave: &str, nome: &str, valor: &str) -> Result<(), String> {
        let (c, v) = (largo(chave), largo(valor));
        let n = (!nome.is_empty()).then(|| largo(nome));
        let pn = n.as_ref().map_or(null(), |x| x.as_ptr());
        // SAFETY: vetores terminados em zero que vivem até o fim da chamada; tamanho em bytes com o zero final.
        let r = unsafe { RegSetKeyValueW(HKEY_CURRENT_USER, c.as_ptr(), pn, REG_SZ, v.as_ptr().cast(), (v.len() * 2) as u32) };
        if r == 0 { Ok(()) } else { Err("o Windows não deixou gravar o menu de contexto".into()) }
    }

    pub fn apagar(chave: &str) -> Result<(), String> {
        let c = largo(chave);
        // SAFETY: vetor terminado em zero que vive até o fim da chamada.
        let r = unsafe { RegDeleteTreeW(HKEY_CURRENT_USER, c.as_ptr()) };
        // 2 = a chave não existia, o que já é o que se quer.
        if r == 0 || r == 2 { Ok(()) } else { Err("o Windows não deixou tirar o menu de contexto".into()) }
    }

    pub fn existe(chave: &str) -> bool {
        let c = largo(chave);
        let (t, d, b) = (std::ptr::null_mut(), std::ptr::null_mut(), std::ptr::null_mut());
        // SAFETY: só consulta; ponteiros de saída nulos são aceitos pela função.
        unsafe { RegGetValueW(HKEY_CURRENT_USER, c.as_ptr(), null(), RRF_RT_ANY, t, d, b) == 0 }
    }

    /// Avisa o Explorer para ler o menu de novo.
    pub fn avisar() {
        // SAFETY: sem ponteiros de dados.
        unsafe { SHChangeNotify(SHCNE_ASSOCCHANGED as _, SHCNF_IDLIST, null(), null()) };
    }
}

#[cfg(windows)]
pub fn menu_ligado() -> bool {
    chaves().first().is_some_and(|c| registro::existe(c))
}

/// Liga ou desliga "Abrir com o NordTool" no menu de contexto dos compactados.
#[cfg(windows)]
pub fn definir_menu(ligar: bool) -> Result<(), String> {
    crate::explorador_acoes::exigir_escrita_segura()?;
    let exe = caminho_simples(&std::env::current_exe().map_err(|e| e.to_string())?);
    for c in chaves() {
        if ligar {
            registro::gravar(&c, "", "Abrir com o NordTool")?;
            registro::gravar(&c, "Icon", &format!("\"{exe}\",0"))?;
            registro::gravar(&format!(r"{c}\command"), "", &format!("\"{exe}\" {ARG_COMPACTADO} \"%1\""))?;
        } else {
            registro::apagar(&c)?;
        }
    }
    registro::avisar();
    Ok(())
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
