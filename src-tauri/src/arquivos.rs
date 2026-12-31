//! Busca instantânea de arquivos por nome dentro da paleta (SPEC-40 E017).
//!
//! O Exe guarda na memória os nomes dos arquivos das pastas da pessoa (Área de Trabalho, Documentos, Downloads,
//! Imagens, Vídeos, Músicas e OneDrive), e a paleta procura nesse índice a cada letra. Ler os nomes é a
//! permissão `arq.ler` do módulo `arquivos`; abrir o arquivo ou mostrá-lo na pasta é `processos`, com registro.
//! Nada sai do computador e nada é gravado em disco: o índice vive só enquanto o NordTool está aberto.

use std::{
    fs,
    path::{Path, PathBuf},
    sync::Mutex,
    time::{Duration, Instant},
};

use serde::Serialize;
use tauri::{AppHandle, Manager};

use crate::ponte;

pub const MODULO: &str = "arquivos";
const MAX_ITENS: usize = 80_000;
const PROFUNDIDADE: usize = 8;
const VALIDADE: Duration = Duration::from_secs(5 * 60);
pub const MAX_ACHADOS: usize = 6;
const PASTAS_IGNORADAS: [&str; 6] = ["node_modules", "appdata", "$recycle.bin", "target", "__pycache__", "venv"];
/// Lista positiva por extensão; não inspeciona o conteúdo e preserva as proteções do aplicativo padrão.
/// Formatos legados ou que admitem macros/scripts, programas, atalhos e desconhecidos só são mostrados na pasta.
const ABRE_DIRETO: [&str; 36] = [
    "pdf", "txt", "md", "csv", "rtf", "docx", "xlsx", "pptx",
    "dwg", "dxf", "dwf", "ifc", "rvt", "skp", "kmz", "png", "jpg", "jpeg", "gif", "bmp", "webp", "tif", "tiff",
    "heic", "mp4", "mov", "avi", "mkv", "wmv", "webm", "mp3", "wav", "m4a", "flac", "ogg", "aac",
];

/// Um arquivo achado: o nome, a pasta em que está (para a pessoa saber qual é) e o caminho completo.
#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Arquivo {
    pub nome: String,
    pub pasta: String,
    pub caminho: String,
}

struct Item {
    chave: String,
    caminho: PathBuf,
}

struct Indice {
    feito: Instant,
    itens: Vec<Item>,
}

static INDICE: Mutex<Option<Indice>> = Mutex::new(None);

/// Minúsculas e sem acento, para "relatorio" achar "Relatório".
pub fn normalizar(texto: &str) -> String {
    texto
        .to_lowercase()
        .chars()
        .map(|c| match c {
            'á' | 'à' | 'â' | 'ã' | 'ä' => 'a',
            'é' | 'è' | 'ê' | 'ë' => 'e',
            'í' | 'ì' | 'î' | 'ï' => 'i',
            'ó' | 'ò' | 'ô' | 'õ' | 'ö' => 'o',
            'ú' | 'ù' | 'û' | 'ü' => 'u',
            'ç' => 'c',
            outro => outro,
        })
        .collect()
}

/// As pastas da pessoa que entram no índice, sem repetir (o OneDrive costuma conter os Documentos).
pub fn pastas_da_pessoa() -> Vec<PathBuf> {
    let mut pastas = Vec::new();
    if let Some(perfil) = std::env::var_os("USERPROFILE").map(PathBuf::from) {
        for p in ["Desktop", "Documents", "Downloads", "Pictures", "Videos", "Music"] {
            pastas.push(perfil.join(p));
        }
    }
    if let Some(nuvem) = std::env::var_os("OneDrive") {
        pastas.push(PathBuf::from(nuvem));
    }
    let mut reais: Vec<PathBuf> = pastas.iter().filter_map(|p| fs::canonicalize(p).ok()).collect();
    reais.sort();
    reais.dedup();
    let copia = reais.clone();
    reais.retain(|p| !copia.iter().any(|outra| outra != p && p.starts_with(outra)));
    reais
}

fn coletar(pasta: &Path, nivel: usize, itens: &mut Vec<Item>) {
    if nivel > PROFUNDIDADE || itens.len() >= MAX_ITENS {
        return;
    }
    let Ok(entradas) = fs::read_dir(pasta) else { return };
    for entrada in entradas.flatten() {
        let nome = entrada.file_name().to_string_lossy().into_owned();
        if nome.starts_with('.') || nome.starts_with('~') {
            continue;
        }
        let Ok(tipo) = entrada.file_type() else { continue };
        if tipo.is_symlink() {
            continue;
        }
        if tipo.is_dir() {
            if !PASTAS_IGNORADAS.contains(&nome.to_lowercase().as_str()) {
                coletar(&entrada.path(), nivel + 1, itens);
            }
        } else if itens.len() < MAX_ITENS {
            itens.push(Item { chave: normalizar(&nome), caminho: entrada.path() });
        }
    }
}

fn montar(pastas: &[PathBuf]) -> Vec<Item> {
    let mut itens = Vec::new();
    for p in pastas {
        coletar(p, 0, &mut itens);
    }
    itens
}

/// Nota de cada achado: começa com o termo, depois começa uma palavra, depois só contém; nome curto primeiro.
fn nota(chave: &str, palavras: &[String]) -> Option<(u8, usize)> {
    if !palavras.iter().all(|w| chave.contains(w.as_str())) {
        return None;
    }
    let primeira = &palavras[0];
    let inicio_de_palavra = chave.split(|c: char| !c.is_alphanumeric()).any(|parte| parte.starts_with(primeira.as_str()));
    let nivel = if chave.starts_with(primeira.as_str()) { 0 } else if inicio_de_palavra { 1 } else { 2 };
    Some((nivel, chave.len()))
}

fn buscar_em(itens: &[Item], consulta: &str) -> Vec<Arquivo> {
    let palavras: Vec<String> = normalizar(consulta).split_whitespace().map(String::from).collect();
    if palavras.is_empty() || palavras.iter().map(|w| w.chars().count()).sum::<usize>() < 2 {
        return Vec::new();
    }
    let mut achados: Vec<((u8, usize), &Item)> = itens.iter().filter_map(|i| nota(&i.chave, &palavras).map(|n| (n, i))).collect();
    achados.sort_by(|a, b| a.0.cmp(&b.0).then_with(|| a.1.caminho.cmp(&b.1.caminho)));
    achados
        .into_iter()
        .take(MAX_ACHADOS)
        .map(|(_, i)| Arquivo {
            nome: i.caminho.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default(),
            pasta: i.caminho.parent().and_then(|p| p.file_name()).map(|n| n.to_string_lossy().into_owned()).unwrap_or_default(),
            caminho: i.caminho.to_string_lossy().into_owned(),
        })
        .collect()
}

/// Procura no índice, montando-o de novo quando tem mais de 5 minutos.
pub fn buscar(consulta: &str, pastas: &[PathBuf]) -> Vec<Arquivo> {
    let mut guarda = INDICE.lock().unwrap_or_else(|e| e.into_inner());
    if guarda.as_ref().is_none_or(|i| i.feito.elapsed() > VALIDADE) {
        *guarda = Some(Indice { feito: Instant::now(), itens: montar(pastas) });
    }
    guarda.as_ref().map(|i| buscar_em(&i.itens, consulta)).unwrap_or_default()
}

/// Só aceita um arquivo que existe dentro das pastas da pessoa; nada que a tela invente.
pub fn conferir_arquivo(caminho: &str, pastas: &[PathBuf]) -> Result<PathBuf, String> {
    let real = fs::canonicalize(caminho).map_err(|_| "o arquivo não existe mais".to_string())?;
    if !real.is_file() {
        return Err("só arquivos abrem pela busca".into());
    }
    if !pastas.iter().any(|p| real.starts_with(p)) {
        return Err("o arquivo está fora das pastas da busca".into());
    }
    Ok(real)
}

/// Só abre direto o que está na lista positiva; sem extensão ou com extensão fora dela, mostra na pasta.
pub fn abre_direto(caminho: &Path) -> bool {
    caminho.extension().and_then(|e| e.to_str()).is_some_and(|e| ABRE_DIRETO.contains(&e.to_lowercase().as_str()))
}

#[cfg(windows)]
fn shell(arquivo: &str, parametros: Option<&str>) -> Result<(), String> {
    use std::{ffi::OsStr, os::windows::ffi::OsStrExt};
    use windows_sys::Win32::UI::{Shell::ShellExecuteW, WindowsAndMessaging::SW_SHOWNORMAL};
    let largo = |s: &str| OsStr::new(s).encode_wide().chain(Some(0)).collect::<Vec<u16>>();
    let (verbo, alvo) = (largo("open"), largo(arquivo));
    let extra = parametros.map(largo);
    let ptr_extra = extra.as_ref().map_or(std::ptr::null(), |v| v.as_ptr());
    // SAFETY: os ponteiros apontam para vetores terminados em zero que vivem até o fim da chamada.
    let r = unsafe { ShellExecuteW(std::ptr::null_mut(), verbo.as_ptr(), alvo.as_ptr(), ptr_extra, std::ptr::null(), SW_SHOWNORMAL) };
    if (r as isize) <= 32 {
        return Err("o Windows não abriu o arquivo".into());
    }
    Ok(())
}

#[cfg(not(windows))]
fn shell(_arquivo: &str, _parametros: Option<&str>) -> Result<(), String> {
    Err("abrir arquivos só funciona no Windows".into())
}

/// Procura arquivos pelo nome (permissão `arq.ler`), fora da linha principal para a tela não travar.
#[tauri::command]
pub async fn arquivos_buscar(app: AppHandle, consulta: String) -> Result<Vec<Arquivo>, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "arq.ler")?;
    tauri::async_runtime::spawn_blocking(move || buscar(&consulta, &pastas_da_pessoa())).await.map_err(|e| e.to_string())
}

/// Abre o arquivo no programa padrão, ou mostra na pasta (permissão `processos`), e registra. Só abre direto os tipos
/// da lista positiva `ABRE_DIRETO`, por extensão; formatos ativos, legados e desconhecidos só são mostrados na pasta.
/// O conteúdo não é analisado, portanto as proteções do aplicativo padrão continuam necessárias.
#[tauri::command]
pub fn arquivos_abrir(app: AppHandle, caminho: String, na_pasta: bool) -> Result<(), String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "processos")?;
    let real = conferir_arquivo(&caminho, &pastas_da_pessoa())?;
    let texto = real.to_string_lossy().trim_start_matches(r"\\?\").to_string();
    let mostrar = na_pasta || !abre_direto(&real);
    if mostrar {
        shell("explorer.exe", Some(&format!("/select,\"{texto}\"")))?;
    } else {
        shell(&texto, None)?;
    }
    let nome = real.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default();
    let resumo = if mostrar { format!("Mostrou {nome} na pasta pela paleta") } else { format!("Abriu {nome} pela paleta") };
    ponte::registrar(&pasta, MODULO, "processos", resumo, None).map(|_| ())
}

#[cfg(test)]
mod testes {
    use super::*;

    fn pasta_teste(nome: &str) -> PathBuf {
        let p = std::env::temp_dir().join(format!("nordtool-arquivos-{nome}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&p);
        fs::create_dir_all(p.join("Obra Next").join("node_modules")).unwrap();
        fs::create_dir_all(p.join(".git")).unwrap();
        fs::canonicalize(&p).unwrap()
    }

    #[test]
    fn modulo_arquivos_tem_as_permissoes_da_e017() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo arquivos no ponte.json");
        assert_eq!(m.etapa, "E017");
        assert_eq!(m.permissoes, vec!["arq.ler".to_string(), "processos".to_string()]);
    }

    #[test]
    fn normaliza_acentos_e_maiusculas() {
        assert_eq!(normalizar("Relatório de Medição.XLSX"), "relatorio de medicao.xlsx");
    }

    #[test]
    fn acha_por_nome_sem_acento_na_ordem_certa_e_pula_pastas_ignoradas() {
        let p = pasta_teste("buscar");
        fs::write(p.join("Obra Next").join("Relatório de medição.xlsx"), b"").unwrap();
        fs::write(p.join("Medição final.pdf"), b"").unwrap();
        fs::write(p.join("Remedicao antiga.pdf"), b"").unwrap();
        fs::write(p.join("Obra Next").join("node_modules").join("medicao.js"), b"").unwrap();
        fs::write(p.join(".git").join("medicao.txt"), b"").unwrap();
        let itens = montar(&[p.clone()]);
        let nomes: Vec<String> = buscar_em(&itens, "medicao").into_iter().map(|a| a.nome).collect();
        assert_eq!(nomes, vec!["Medição final.pdf", "Relatório de medição.xlsx", "Remedicao antiga.pdf"]);
        let achado = &buscar_em(&itens, "relatorio medicao")[0];
        assert_eq!((achado.nome.as_str(), achado.pasta.as_str()), ("Relatório de medição.xlsx", "Obra Next"));
        assert!(buscar_em(&itens, "m").is_empty());
        let _ = fs::remove_dir_all(&p);
    }

    #[test]
    fn so_aceita_arquivo_de_dentro_das_pastas() {
        let p = pasta_teste("conferir");
        let fora = pasta_teste("fora");
        fs::write(p.join("planilha.xlsx"), b"").unwrap();
        fs::write(fora.join("outro.pdf"), b"").unwrap();
        let pastas = [p.clone()];
        assert!(conferir_arquivo(&p.join("planilha.xlsx").to_string_lossy(), &pastas).is_ok());
        assert!(conferir_arquivo(&fora.join("outro.pdf").to_string_lossy(), &pastas).unwrap_err().contains("fora"));
        assert!(conferir_arquivo(&p.join("Obra Next").to_string_lossy(), &pastas).unwrap_err().contains("só arquivos"));
        assert!(conferir_arquivo(&p.join("..").join("nada.pdf").to_string_lossy(), &pastas).is_err());
        let _ = fs::remove_dir_all(&p);
        let _ = fs::remove_dir_all(&fora);
    }

    #[test]
    fn so_abre_direto_tipos_da_lista_positiva() {
        for ok in ["C:/x/planta.DWG", "medição.xlsx", "foto.JPG", "relatorio.pdf", "video.Mp4"] {
            assert!(abre_direto(Path::new(ok)), "{ok} deveria abrir direto");
        }
        for nao in [
            "instalar.EXE", "a.bat", "b.cmd", "c.ps1", "d.vbs", "e.js", "f.hta", "g.cpl", "h.url", "i.lnk", "j.scr",
            "k.msi", "l.reg", "m.html", "n.svg", "o.xlsm", "p.docm", "q.jar", "r.appref-ms", "t.zip", "sem-extensao", "s.desconhecido",
            "legado.DOC", "planilha.XLS", "slides.PPT", "texto.odt", "tabela.ods", "slides.odp",
        ] {
            assert!(!abre_direto(Path::new(nao)), "{nao} deveria só ser mostrado na pasta");
        }
    }
}
