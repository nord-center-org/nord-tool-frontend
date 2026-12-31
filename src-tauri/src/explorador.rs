//! Explorador de arquivos com abas e painel duplo (SPEC-40 E019): listar as pastas da pessoa (parte 1) e a
//! pré-visualização de imagens e textos (parte 2).
//!
//! O explorador anda só dentro das pastas da pessoa (Área de Trabalho, Documentos, Downloads, Imagens, Vídeos,
//! Músicas e OneDrive, as mesmas da busca da E017). Ler é a permissão `arq.ler` do módulo `explorador`; abrir um
//! arquivo usa o comando da E017 (`arquivos_abrir`), com a mesma lista positiva do que abre direto.

use std::{
    fs,
    io::Read,
    path::{Path, PathBuf},
    time::UNIX_EPOCH,
};

use serde::Serialize;
use tauri::{AppHandle, Manager};

use crate::{arquivos, ponte};

pub const MODULO: &str = "explorador";
pub const MAX_ITENS: usize = 5_000;

/// Uma pasta raiz do explorador: o nome que aparece na lateral e o caminho real.
#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Raiz {
    pub nome: String,
    pub caminho: String,
}

/// Um item de uma pasta: arquivo ou subpasta, com tamanho em bytes e data de alteração em milissegundos.
#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Item {
    pub nome: String,
    pub caminho: String,
    pub pasta: bool,
    pub tamanho: u64,
    pub modificado: u64,
}

/// O conteúdo de uma pasta, com a trilha desde a raiz (para o caminho clicável no topo do painel).
#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Pasta {
    pub caminho: String,
    pub trilha: Vec<Raiz>,
    pub itens: Vec<Item>,
    pub cortada: bool,
}

fn nome_de(caminho: &Path) -> String {
    caminho.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_else(|| caminho.to_string_lossy().into_owned())
}

/// As raízes com nome amigável; uma pasta que não existe neste computador não aparece.
pub fn raizes(pastas: &[PathBuf]) -> Vec<Raiz> {
    let amigavel = |n: &str| match n.to_lowercase().as_str() {
        "desktop" => "Área de Trabalho".to_string(),
        "documents" => "Documentos".to_string(),
        "downloads" => "Downloads".to_string(),
        "pictures" => "Imagens".to_string(),
        "videos" => "Vídeos".to_string(),
        "music" => "Músicas".to_string(),
        _ => n.to_string(),
    };
    pastas.iter().map(|p| Raiz { nome: amigavel(&nome_de(p)), caminho: p.to_string_lossy().into_owned() }).collect()
}

/// Só aceita uma pasta que existe dentro das raízes; devolve o caminho real e a raiz em que está.
pub fn conferir_pasta(caminho: &str, pastas: &[PathBuf]) -> Result<(PathBuf, PathBuf), String> {
    let real = fs::canonicalize(caminho).map_err(|_| "a pasta não existe mais".to_string())?;
    if !real.is_dir() {
        return Err("isso não é uma pasta".into());
    }
    let raiz = pastas.iter().find(|p| real.starts_with(p)).ok_or_else(|| "a pasta está fora das pastas do explorador".to_string())?;
    Ok((real, raiz.clone()))
}

/// Lista a pasta: subpastas primeiro, depois arquivos, em ordem alfabética, sem ocultos nem atalhos simbólicos.
pub fn listar(caminho: &str, pastas: &[PathBuf]) -> Result<Pasta, String> {
    let (real, raiz) = conferir_pasta(caminho, pastas)?;
    let mut itens = Vec::new();
    let mut cortada = false;
    for entrada in fs::read_dir(&real).map_err(|_| "o Windows não deixou ler esta pasta".to_string())?.flatten() {
        let nome = entrada.file_name().to_string_lossy().into_owned();
        if nome.starts_with('.') || nome.starts_with('~') || nome.eq_ignore_ascii_case("desktop.ini") {
            continue;
        }
        let Ok(tipo) = entrada.file_type() else { continue };
        if tipo.is_symlink() {
            continue;
        }
        if itens.len() >= MAX_ITENS {
            cortada = true;
            break;
        }
        let meta = entrada.metadata().ok();
        let quando = meta.as_ref().and_then(|m| m.modified().ok()).and_then(|t| t.duration_since(UNIX_EPOCH).ok());
        let modificado = quando.map(|d| d.as_millis() as u64).unwrap_or(0);
        itens.push(Item {
            nome,
            caminho: entrada.path().to_string_lossy().into_owned(),
            pasta: tipo.is_dir(),
            tamanho: if tipo.is_dir() { 0 } else { meta.map(|m| m.len()).unwrap_or(0) },
            modificado,
        });
    }
    itens.sort_by(|a, b| b.pasta.cmp(&a.pasta).then_with(|| arquivos::normalizar(&a.nome).cmp(&arquivos::normalizar(&b.nome))));
    // A trilha vai da raiz (com o nome amigável) até a pasta aberta.
    let mut trilha: Vec<Raiz> = real.ancestors().take_while(|a| a.starts_with(&raiz)).map(|a| Raiz { nome: nome_de(a), caminho: a.to_string_lossy().into_owned() }).collect();
    trilha.reverse();
    if let (Some(primeira), Some(r)) = (trilha.first_mut(), raizes(std::slice::from_ref(&raiz)).pop()) {
        primeira.nome = r.nome;
    }
    Ok(Pasta { caminho: real.to_string_lossy().into_owned(), trilha, itens, cortada })
}

/// As pastas raiz do explorador (permissão `arq.ler`).
#[tauri::command]
pub fn explorador_raizes(app: AppHandle) -> Result<Vec<Raiz>, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "arq.ler")?;
    Ok(raizes(&arquivos::pastas_da_pessoa()))
}

/// O conteúdo de uma pasta (permissão `arq.ler`), fora da linha principal para a tela não travar.
#[tauri::command]
pub async fn explorador_listar(app: AppHandle, caminho: String) -> Result<Pasta, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "arq.ler")?;
    tauri::async_runtime::spawn_blocking(move || listar(&caminho, &arquivos::pastas_da_pessoa())).await.map_err(|e| e.to_string())?
}

/// Pré-visualização (E019, parte 2): imagem até 8 MB, vai em base64 com o tipo; texto até 64 KB, vai como texto.
/// Outros tipos (PDF, Office, desenhos, programas, SVG e páginas) não são lidos: a tela mostra só nome, tamanho e data.
#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Previa {
    pub tipo: String,
    pub mime: String,
    pub dados: String,
    pub cortado: bool,
}

pub const MAX_IMAGEM: u64 = 8 * 1024 * 1024;
pub const MAX_TEXTO: usize = 64 * 1024;
const IMAGENS: [(&str, &str); 7] =
    [("png", "image/png"), ("jpg", "image/jpeg"), ("jpeg", "image/jpeg"), ("gif", "image/gif"), ("bmp", "image/bmp"), ("webp", "image/webp"), ("ico", "image/x-icon")];
const TEXTOS: [&str; 9] = ["txt", "md", "csv", "log", "json", "xml", "ini", "cfg", "yaml"];

/// Base64 padrão (RFC 4648), sem dependência nova.
pub fn base64(bytes: &[u8]) -> String {
    const T: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut saida = String::with_capacity(bytes.len().div_ceil(3) * 4);
    for bloco in bytes.chunks(3) {
        let n = (u32::from(bloco[0]) << 16) | (u32::from(*bloco.get(1).unwrap_or(&0)) << 8) | u32::from(*bloco.get(2).unwrap_or(&0));
        for i in 0..4 {
            saida.push(if i <= bloco.len() { T[((n >> (18 - 6 * i)) & 63) as usize] as char } else { '=' });
        }
    }
    saida
}

/// Lê a pré-visualização de um arquivo de dentro das raízes; tipo "nenhum" quando não é imagem nem texto.
pub fn previa(caminho: &str, pastas: &[PathBuf]) -> Result<Previa, String> {
    let real = arquivos::conferir_arquivo(caminho, pastas)?;
    let ext = real.extension().and_then(|e| e.to_str()).map(str::to_lowercase).unwrap_or_default();
    let nada = |tipo: &str| Previa { tipo: tipo.into(), mime: String::new(), dados: String::new(), cortado: false };
    if let Some((_, mime)) = IMAGENS.iter().find(|(e, _)| *e == ext) {
        if fs::metadata(&real).map(|m| m.len()).unwrap_or(u64::MAX) > MAX_IMAGEM {
            return Ok(nada("grande"));
        }
        let bytes = fs::read(&real).map_err(|_| "o Windows não deixou ler o arquivo".to_string())?;
        return Ok(Previa { tipo: "imagem".into(), mime: (*mime).into(), dados: base64(&bytes), cortado: false });
    }
    if TEXTOS.contains(&ext.as_str()) {
        let mut bytes = Vec::new();
        fs::File::open(&real).and_then(|f| f.take(MAX_TEXTO as u64 + 1).read_to_end(&mut bytes)).map_err(|_| "o Windows não deixou ler o arquivo".to_string())?;
        let cortado = bytes.len() > MAX_TEXTO;
        bytes.truncate(MAX_TEXTO);
        return Ok(Previa { tipo: "texto".into(), mime: "text/plain".into(), dados: String::from_utf8_lossy(&bytes).into_owned(), cortado });
    }
    Ok(nada("nenhum"))
}

/// A pré-visualização do arquivo selecionado (permissão `arq.ler`), fora da linha principal.
#[tauri::command]
pub async fn explorador_previa(app: AppHandle, caminho: String) -> Result<Previa, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "arq.ler")?;
    tauri::async_runtime::spawn_blocking(move || previa(&caminho, &arquivos::pastas_da_pessoa())).await.map_err(|e| e.to_string())?
}

#[cfg(test)]
mod testes {
    use super::*;

    fn pasta_teste(nome: &str) -> PathBuf {
        let p = std::env::temp_dir().join(format!("nordtool-explorador-{nome}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&p);
        fs::create_dir_all(p.join("Obras").join("Next")).unwrap();
        fs::canonicalize(&p).unwrap()
    }

    #[test]
    fn modulo_explorador_tem_as_permissoes_da_e019() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo explorador no ponte.json");
        assert_eq!(m.etapa, "E019");
        assert_eq!(m.permissoes, vec!["arq.ler".to_string(), "arq.escrever".to_string(), "arq.lixeira".to_string()]);
    }

    #[test]
    fn lista_pastas_primeiro_sem_ocultos_e_com_a_trilha() {
        let p = pasta_teste("listar");
        fs::write(p.join("Obras").join("zeta.pdf"), b"1234").unwrap();
        fs::write(p.join("Obras").join("Ávila.xlsx"), b"").unwrap();
        fs::write(p.join("Obras").join(".oculto"), b"").unwrap();
        fs::write(p.join("Obras").join("desktop.ini"), b"").unwrap();
        let r = listar(&p.join("Obras").to_string_lossy(), &[p.clone()]).unwrap();
        let nomes: Vec<&str> = r.itens.iter().map(|i| i.nome.as_str()).collect();
        assert_eq!(nomes, vec!["Next", "Ávila.xlsx", "zeta.pdf"]);
        assert!(r.itens[0].pasta && !r.itens[2].pasta && r.itens[2].tamanho == 4);
        assert_eq!((r.trilha.len(), r.trilha[1].nome.as_str(), r.cortada), (2, "Obras", false));
        assert_eq!(raizes(&[PathBuf::from("C:/Users/x/Documents")])[0].nome, "Documentos");
        let _ = fs::remove_dir_all(&p);
    }

    #[test]
    fn so_anda_dentro_das_raizes() {
        let p = pasta_teste("raiz");
        let fora = pasta_teste("fora");
        fs::write(p.join("arquivo.txt"), b"").unwrap();
        let pastas = [p.clone()];
        assert!(listar(&p.to_string_lossy(), &pastas).is_ok());
        assert!(listar(&fora.to_string_lossy(), &pastas).unwrap_err().contains("fora"));
        assert!(listar(&p.join("..").to_string_lossy(), &pastas).is_err());
        assert!(listar(&p.join("arquivo.txt").to_string_lossy(), &pastas).unwrap_err().contains("não é uma pasta"));
        assert!(listar(&p.join("nada").to_string_lossy(), &pastas).unwrap_err().contains("não existe"));
        let _ = fs::remove_dir_all(&p);
        let _ = fs::remove_dir_all(&fora);
    }

    #[test]
    fn base64_igual_ao_padrao() {
        assert_eq!(base64(b""), "");
        assert_eq!(base64(b"f"), "Zg==");
        assert_eq!(base64(b"fo"), "Zm8=");
        assert_eq!(base64(b"foobar"), "Zm9vYmFy");
    }

    #[test]
    fn previa_de_imagem_texto_e_o_resto() {
        let p = pasta_teste("previa");
        fs::write(p.join("foto.PNG"), [137u8, 80, 78, 71]).unwrap();
        fs::write(p.join("nota.txt"), "olá".repeat(30_000)).unwrap();
        fs::write(p.join("planta.dwg"), b"x").unwrap();
        fs::write(p.join("desenho.svg"), b"<svg/>").unwrap();
        let pastas = [p.clone()];
        let img = previa(&p.join("foto.PNG").to_string_lossy(), &pastas).unwrap();
        assert_eq!((img.tipo.as_str(), img.mime.as_str(), img.dados.as_str()), ("imagem", "image/png", "iVBORw=="));
        let txt = previa(&p.join("nota.txt").to_string_lossy(), &pastas).unwrap();
        assert!(txt.tipo == "texto" && txt.cortado && txt.dados.starts_with("olá"));
        assert_eq!(previa(&p.join("planta.dwg").to_string_lossy(), &pastas).unwrap().tipo, "nenhum");
        assert_eq!(previa(&p.join("desenho.svg").to_string_lossy(), &pastas).unwrap().tipo, "nenhum", "SVG pode ter script");
        assert!(previa(&p.join("Obras").to_string_lossy(), &pastas).is_err(), "pasta não tem prévia");
        let _ = fs::remove_dir_all(&p);
    }
}
