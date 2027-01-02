//! Painel de monitores, parte 3 (SPEC-40 E106): perfis por monitor. Um perfil guarda o modo (resolução e frequência)
//! de cada monitor ligado na hora de salvar. Aplicar usa a mesma troca segura da parte 2: só modos que cada monitor
//! lista, tudo volta sozinho em 15 segundos sem confirmação, e monitores do perfil que não estão ligados ficam de fora.
//! Os perfis ficam em `monitores-perfis.json`. Permissão `sistema.alterar`.

use std::path::Path;

use serde::{Deserialize, Serialize};
use tauri::AppHandle;

use super::troca::{comecar, conferir, pasta, sistema, voltar_pendente, Item, Troca};
use super::{Modo, Monitor, MODULO};
use crate::ponte;

const ARQUIVO: &str = "monitores-perfis.json";
pub const MAX_PERFIS: usize = 10;

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
pub struct ItemPerfil {
    dispositivo: String,
    /// O nome do monitor na hora de salvar, só para a tela.
    monitor: String,
    modo: Modo,
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
pub struct Perfil {
    nome: String,
    itens: Vec<ItemPerfil>,
}

pub fn nome_ok(nome: &str) -> bool {
    let n = nome.trim();
    !n.is_empty() && n.chars().count() <= 40 && !n.chars().any(char::is_control)
}

/// O perfil com o modo atual de cada monitor.
pub fn montar(nome: &str, lista: &[Monitor]) -> Result<Perfil, String> {
    if !nome_ok(nome) {
        return Err("o nome do perfil tem que ter de 1 a 40 letras".into());
    }
    if lista.is_empty() {
        return Err("o Windows não contou nenhum monitor ligado".into());
    }
    let itens = lista.iter().map(|m| ItemPerfil { dispositivo: m.dispositivo.clone(), monitor: m.nome.clone(), modo: m.atual.clone() }).collect();
    Ok(Perfil { nome: nome.trim().to_string(), itens })
}

/// Junta ou troca o perfil pelo nome, até `MAX_PERFIS`.
pub fn guardar(mut v: Vec<Perfil>, p: Perfil) -> Result<Vec<Perfil>, String> {
    v.retain(|x| !x.nome.eq_ignore_ascii_case(&p.nome));
    if v.len() >= MAX_PERFIS {
        return Err(format!("são até {MAX_PERFIS} perfis"));
    }
    v.push(p);
    Ok(v)
}

/// O que trocar para aplicar o perfil: cada monitor ligado que ainda não está no modo do perfil, conferido como na
/// troca de um só; e quantos monitores do perfil não estão ligados.
pub fn plano(perfil: &Perfil, lista: &[Monitor]) -> Result<(Vec<Item>, usize), String> {
    let mut itens = Vec::new();
    let mut faltaram = 0;
    for i in &perfil.itens {
        match lista.iter().find(|m| m.dispositivo == i.dispositivo) {
            None => faltaram += 1,
            Some(m) if m.atual == i.modo => {}
            Some(_) => itens.push((i.dispositivo.clone(), conferir(lista, &i.dispositivo, &i.modo)?, i.modo.clone())),
        }
    }
    if itens.is_empty() {
        return Err(if faltaram == perfil.itens.len() { "nenhum monitor desse perfil está ligado".into() } else { "os monitores já estão como no perfil".into() });
    }
    Ok((itens, faltaram))
}

fn ler(p: &Path) -> Vec<Perfil> {
    std::fs::read_to_string(p.join(ARQUIVO)).ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or_default()
}

fn gravar(p: &Path, v: &[Perfil]) -> Result<(), String> {
    std::fs::create_dir_all(p).map_err(|e| e.to_string())?;
    std::fs::write(p.join(ARQUIVO), serde_json::to_string_pretty(v).map_err(|e| e.to_string())?).map_err(|e| e.to_string())
}

/// Os perfis guardados (permissão `sistema.ler`).
#[tauri::command]
pub fn monitores_perfis(app: AppHandle) -> Result<Vec<Perfil>, String> {
    let p = pasta(&app)?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "sistema.ler")?;
    Ok(ler(&p))
}

/// Guarda o modo atual de cada monitor com o nome dado, ou apaga o perfil com `apagar` (permissão `sistema.alterar`).
#[tauri::command]
pub async fn monitores_perfil_salvar(app: AppHandle, nome: String, apagar: bool) -> Result<Vec<Perfil>, String> {
    let p = pasta(&app)?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "sistema.alterar")?;
    let v = if apagar {
        let mut v = ler(&p);
        v.retain(|x| !x.nome.eq_ignore_ascii_case(nome.trim()));
        v
    } else {
        let lista = tauri::async_runtime::spawn_blocking(sistema::ler).await.map_err(|e| e.to_string())?;
        guardar(ler(&p), montar(&nome, &lista)?)?
    };
    gravar(&p, &v)?;
    let como = if apagar { "Apagou" } else { "Salvou" };
    ponte::registrar(&p, MODULO, "sistema.alterar", format!("{como} o perfil de monitores \"{}\"", nome.trim()), None)?;
    Ok(v)
}

/// Aplica o perfil com a troca segura: volta sozinho em 15 segundos sem confirmação (permissão `sistema.alterar`).
#[tauri::command]
pub async fn monitores_perfil_aplicar(app: AppHandle, nome: String) -> Result<Troca, String> {
    let p = pasta(&app)?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "sistema.alterar")?;
    let perfil = ler(&p).into_iter().find(|x| x.nome.eq_ignore_ascii_case(nome.trim())).ok_or("esse perfil não existe mais")?;
    voltar_pendente(&p, None, "Voltou")?;
    let lista = tauri::async_runtime::spawn_blocking(sistema::ler).await.map_err(|e| e.to_string())?;
    let (itens, faltaram) = plano(&perfil, &lista)?;
    comecar(&p, itens, faltaram)
}

#[cfg(test)]
mod testes {
    use super::*;

    fn modo(l: u32, a: u32, f: u32) -> Modo {
        Modo { largura: l, altura: a, frequencia: f }
    }

    fn mon(d: &str, atual: Modo) -> Monitor {
        Monitor { dispositivo: d.into(), nome: "Tela".into(), modos: vec![modo(1920, 1080, 144), modo(1920, 1080, 60), modo(1280, 720, 60)], atual, ..Default::default() }
    }

    #[test]
    fn perfil_guarda_e_aplica_so_o_que_mudou() {
        let agora = [mon("A", modo(1920, 1080, 144)), mon("B", modo(1920, 1080, 60))];
        let perfil = montar(" Jogo ", &agora).unwrap();
        assert_eq!((perfil.nome.as_str(), perfil.itens.len()), ("Jogo", 2));
        let depois = [mon("A", modo(1280, 720, 60)), mon("B", modo(1920, 1080, 60))];
        let (itens, faltaram) = plano(&perfil, &depois).unwrap();
        assert_eq!((itens, faltaram), (vec![("A".into(), modo(1280, 720, 60), modo(1920, 1080, 144))], 0));
        assert!(plano(&perfil, &agora).unwrap_err().contains("já estão"));
        assert_eq!(plano(&perfil, &[mon("A", modo(1920, 1080, 60))]).unwrap().1, 1);
        assert!(plano(&perfil, &[]).unwrap_err().contains("nenhum monitor"));
        assert!(montar("", &agora).is_err() && montar(&"x".repeat(41), &agora).is_err());
        let v = guardar(vec![perfil.clone()], Perfil { nome: "jogo".into(), itens: vec![] }).unwrap();
        assert_eq!(v.len(), 1);
    }
}
