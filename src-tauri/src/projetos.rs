//! Gerenciador de projetos e modelos, parte 1 (SPEC-40 E049). O exe procura, nas pastas da pessoa (as mesmas da busca
//! de arquivos da E017), os arquivos das suítes pesadas: desenhos do AutoCAD e do ZWCAD, modelos do Revit, do SketchUp,
//! do ArchiCAD e do Rhino, arquivos IFC e os modelos (templates) de cada programa. Os PDFs entram só quando estão na
//! mesma pasta de um desses, porque costumam ser as plotagens do projeto. Só lê (`arq.ler`): abrir continua pelo
//! `arquivos_abrir`, que confere a pasta e o tipo. O que vira grupo e texto a tela decide (utils/projetosModelos.ts).

use std::{
    collections::HashSet,
    fs,
    path::{Path, PathBuf},
    time::UNIX_EPOCH,
};

use serde::Serialize;
use tauri::{AppHandle, Manager};

use crate::{arquivos, ponte};

pub const MODULO: &str = "projetos";
pub const MAX_ARQUIVOS: usize = 3000;
const PROFUNDIDADE: usize = 8;
const PASTAS_IGNORADAS: [&str; 6] = ["node_modules", "appdata", "$recycle.bin", "target", "__pycache__", "venv"];
/// Extensões das suítes pesadas. Os arquivos de cópia de segurança (.bak, .sv$, .rvt.0001) ficam de fora.
const PROJETO: [&str; 14] = ["dwg", "dxf", "dwf", "dwt", "rvt", "rfa", "rte", "rft", "skp", "ifc", "pln", "tpl", "3dm", "nwd"];

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct ArquivoProjeto {
    pub nome: String,
    pub pasta: String,
    pub caminho: String,
    pub extensao: String,
    pub tamanho: u64,
    /// Milissegundos desde 1970, ou 0 quando o Windows não informa.
    pub modificado: u64,
}

#[derive(Serialize, Clone, Debug, PartialEq, Default)]
pub struct Projetos {
    pub arquivos: Vec<ArquivoProjeto>,
    pub cortada: bool,
}

fn extensao(caminho: &Path) -> String {
    caminho.extension().and_then(|e| e.to_str()).map(|e| e.to_lowercase()).unwrap_or_default()
}

fn item(caminho: &Path) -> Option<ArquivoProjeto> {
    let meta = fs::metadata(caminho).ok()?;
    let modificado = meta.modified().ok().and_then(|t| t.duration_since(UNIX_EPOCH).ok()).map_or(0, |d| d.as_millis() as u64);
    Some(ArquivoProjeto {
        nome: caminho.file_name()?.to_string_lossy().into_owned(),
        pasta: caminho.parent().map(|p| p.to_string_lossy().trim_start_matches(r"\\?\").to_string()).unwrap_or_default(),
        caminho: caminho.to_string_lossy().trim_start_matches(r"\\?\").to_string(),
        extensao: extensao(caminho),
        tamanho: meta.len(),
        modificado,
    })
}

fn coletar(pasta: &Path, nivel: usize, saida: &mut Projetos) {
    if nivel > PROFUNDIDADE || saida.cortada {
        return;
    }
    let Ok(entradas) = fs::read_dir(pasta) else { return };
    let mut pdfs = Vec::new();
    let mut tem_projeto = false;
    let mut subpastas = Vec::new();
    for entrada in entradas.flatten() {
        let nome = entrada.file_name().to_string_lossy().into_owned();
        if nome.starts_with('.') || nome.starts_with('~') {
            continue;
        }
        let Ok(tipo) = entrada.file_type() else { continue };
        if tipo.is_symlink() {
            continue;
        }
        let caminho = entrada.path();
        if tipo.is_dir() {
            if !PASTAS_IGNORADAS.contains(&nome.to_lowercase().as_str()) {
                subpastas.push(caminho);
            }
            continue;
        }
        let ext = extensao(&caminho);
        if PROJETO.contains(&ext.as_str()) {
            tem_projeto = true;
            if saida.arquivos.len() >= MAX_ARQUIVOS {
                saida.cortada = true;
                return;
            }
            if let Some(i) = item(&caminho) {
                saida.arquivos.push(i);
            }
        } else if ext == "pdf" {
            pdfs.push(caminho);
        }
    }
    if tem_projeto {
        for p in pdfs {
            if saida.arquivos.len() >= MAX_ARQUIVOS {
                saida.cortada = true;
                return;
            }
            if let Some(i) = item(&p) {
                saida.arquivos.push(i);
            }
        }
    }
    subpastas.sort();
    for s in subpastas {
        coletar(&s, nivel + 1, saida);
    }
}

/// Procura nas pastas dadas, sem passar duas vezes pela mesma (o OneDrive costuma conter os Documentos).
pub fn listar(pastas: &[PathBuf]) -> Projetos {
    let mut saida = Projetos::default();
    let mut vistas = HashSet::new();
    for p in pastas {
        if vistas.insert(p.clone()) {
            coletar(p, 0, &mut saida);
        }
    }
    saida
}

/// Lista os projetos e modelos das pastas da pessoa (permissão `arq.ler`), fora da linha principal.
#[tauri::command]
pub async fn projetos_listar(app: AppHandle) -> Result<Projetos, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "arq.ler")?;
    tauri::async_runtime::spawn_blocking(|| listar(&arquivos::pastas_da_pessoa())).await.map_err(|e| e.to_string())
}

#[cfg(test)]
mod testes {
    use super::*;

    fn pasta_teste(nome: &str) -> PathBuf {
        let p = std::env::temp_dir().join(format!("nordtool-projetos-{nome}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&p);
        fs::create_dir_all(p.join("Obra Next").join("Plotagens")).unwrap();
        fs::create_dir_all(p.join("Obra Next").join("node_modules")).unwrap();
        fs::create_dir_all(p.join("Pessoal")).unwrap();
        for (arq, conteudo) in [
            ("Obra Next/Arquitetura R03.dwg", "a"), ("Obra Next/Arquitetura R03.bak", "b"), ("Obra Next/Memorial.pdf", "c"),
            ("Obra Next/Plotagens/Prancha 01.pdf", "d"), ("Obra Next/Modelo.RVT", "e"), ("Obra Next/node_modules/x.dwg", "f"),
            ("Obra Next/~$Arquitetura.dwg", "g"), ("Pessoal/Recibo.pdf", "h"), ("Pessoal/Casa.skp", "i"), ("Modelo NordTool.dwt", "j"),
        ] {
            fs::write(p.join(arq), conteudo).unwrap();
        }
        p
    }

    #[test]
    fn acha_projetos_modelos_e_pdfs_ao_lado() {
        let p = pasta_teste("lista");
        let r = listar(&[p.clone(), p.clone()]);
        let mut nomes: Vec<&str> = r.arquivos.iter().map(|a| a.nome.as_str()).collect();
        nomes.sort();
        assert_eq!(nomes, vec!["Arquitetura R03.dwg", "Casa.skp", "Memorial.pdf", "Modelo NordTool.dwt", "Modelo.RVT", "Recibo.pdf"]);
        assert!(!r.cortada);
        let rvt = r.arquivos.iter().find(|a| a.nome == "Modelo.RVT").unwrap();
        assert_eq!(rvt.extensao, "rvt");
        assert_eq!(rvt.tamanho, 1);
        assert!(rvt.modificado > 0);
        assert!(rvt.pasta.ends_with("Obra Next"));
        let _ = fs::remove_dir_all(&p);
    }

    #[test]
    fn projetos_so_tem_a_permissao_de_ler_arquivos() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo projetos no ponte.json");
        assert_eq!((m.etapa.as_str(), m.permissoes.clone()), ("E049", vec!["arq.ler".to_string()]));
    }
}
