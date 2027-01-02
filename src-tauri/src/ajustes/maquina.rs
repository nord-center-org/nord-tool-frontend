//! Ajustes do Windows, parte 2 (SPEC-40 E033): o modo Avançado, uma lista fechada de políticas da máquina (HKLM) que
//! valem para todos os usuários. Cada aplicação passa pelo auxiliar de administrador (E008), que cria antes um ponto
//! de restauração do Windows e só grava valores desta lista. O valor de antes fica guardado, e o desfazer põe de volta
//! exatamente aquilo (ou apaga o valor que não existia), também pelo auxiliar.

use std::path::Path;

use serde::Serialize;
use tauri::{AppHandle, Manager};

use super::{Anteriores, MODULO};
use crate::hardware::Fonte;
use crate::ponte;

const ARQUIVO: &str = "ajustes-maquina-anteriores.json";
const POLITICAS: &str = r"SOFTWARE\Policies\Microsoft";

/// (id, grupo, nome, explicação, chave na máquina, valor, como fica ajustado)
pub const AVANCADOS: [(&str, &str, &str, &str, &str, &str, u32); 4] = [
    ("telemetria-minima", "Privacidade (todos os usuários)", "Mandar só o diagnóstico obrigatório", "O Windows manda à Microsoft só o mínimo para se manter seguro e atualizado.", r"SOFTWARE\Policies\Microsoft\Windows\DataCollection", "AllowTelemetry", 1),
    ("historico-atividades", "Privacidade (todos os usuários)", "Não guardar o histórico de atividades", "O Windows para de registrar os apps e arquivos que você abre para a linha do tempo.", r"SOFTWARE\Policies\Microsoft\Windows\System", "PublishUserActivities", 0),
    ("widgets", "Área de trabalho (todos os usuários)", "Tirar os widgets de notícias da barra de tarefas", "Some o painel de notícias e clima do Windows 11, que carrega anúncios.", r"SOFTWARE\Policies\Microsoft\Dsh", "AllowNewsAndInterests", 0),
    ("cortana", "Busca (todos os usuários)", "Desligar a Cortana", "A assistente de voz da Microsoft não abre mais na busca.", r"SOFTWARE\Policies\Microsoft\Windows\Windows Search", "AllowCortana", 0),
];

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct AjusteMaquina {
    id: &'static str,
    grupo: &'static str,
    nome: &'static str,
    explicacao: &'static str,
    ativo: bool,
    pode_desfazer: bool,
}

type Linha = (&'static str, &'static str, &'static str, &'static str, &'static str, &'static str, u32);

fn achar(id: &str) -> Result<&'static Linha, String> {
    AVANCADOS.iter().find(|a| a.0 == id).ok_or_else(|| format!("o ajuste {id} não está na lista do modo Avançado"))
}

/// Confere, também no lado elevado, que cada item é da lista fechada (e só a chave e o valor dela serão gravados).
pub fn validar(itens: &[(String, Option<u32>)]) -> Result<(), String> {
    if itens.is_empty() || itens.len() > AVANCADOS.len() {
        return Err("escolha pelo menos um ajuste do modo Avançado".into());
    }
    for (i, (id, _)) in itens.iter().enumerate() {
        achar(id)?;
        if itens[..i].iter().any(|(o, _)| o == id) {
            return Err("o mesmo ajuste veio duas vezes".into());
        }
    }
    Ok(())
}

pub fn listar(f: &dyn Fonte, anteriores: &Anteriores) -> Vec<AjusteMaquina> {
    AVANCADOS
        .iter()
        .map(|&(id, grupo, nome, explicacao, chave, valor, alvo)| AjusteMaquina {
            id, grupo, nome, explicacao,
            ativo: f.numero(chave, valor) == Some(u64::from(alvo)),
            pode_desfazer: anteriores.contains_key(id),
        })
        .collect()
}

/// Aplicar: o valor novo de cada id que ainda não está ajustado, guardando o de antes. Desfazer: o valor guardado.
pub fn plano(f: &dyn Fonte, ids: &[String], mut anteriores: Anteriores, desfazer: bool) -> Result<(Vec<(String, Option<u32>)>, Anteriores), String> {
    let mut itens = Vec::new();
    for id in ids {
        let &(id, _, nome, _, chave, valor, alvo) = achar(id)?;
        if desfazer {
            let antes = anteriores.remove(id).ok_or_else(|| format!("{nome}: não foi o NordTool que mudou, então não há o que desfazer"))?;
            itens.push((id.to_string(), antes));
            continue;
        }
        let atual = f.numero(chave, valor).and_then(|v| u32::try_from(v).ok());
        if atual == Some(alvo) {
            continue;
        }
        anteriores.entry(id.to_string()).or_insert(atual);
        itens.push((id.to_string(), Some(alvo)));
    }
    Ok((itens, anteriores))
}

/// Lado elevado: grava cada valor da lista fechada na máquina, ou apaga o que antes não existia.
#[cfg(windows)]
pub fn gravar(itens: &[(String, Option<u32>)]) -> Result<(), String> {
    validar(itens)?;
    for (id, novo) in itens {
        let &(_, _, _, _, chave, valor, _) = achar(id)?;
        sistema::gravar(chave, valor, *novo)?;
    }
    Ok(())
}

fn ler_anteriores(pasta: &Path) -> Anteriores {
    std::fs::read_to_string(pasta.join(ARQUIVO)).ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or_default()
}

fn gravar_anteriores(pasta: &Path, a: &Anteriores) -> Result<(), String> {
    std::fs::create_dir_all(pasta).map_err(|e| e.to_string())?;
    std::fs::write(pasta.join(ARQUIVO), serde_json::to_string_pretty(a).map_err(|e| e.to_string())?).map_err(|e| e.to_string())
}

/// Lista os ajustes do modo Avançado e como estão (permissão `sistema.ler`; ler a máquina não pede administrador).
#[tauri::command]
pub fn ajustes_avancados_listar(app: AppHandle) -> Result<Vec<AjusteMaquina>, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "sistema.ler")?;
    #[cfg(windows)]
    return Ok(listar(&crate::hardware::sistema::Windows, &ler_anteriores(&pasta)));
    #[cfg(not(windows))]
    Err("os ajustes só existem no Windows".into())
}

/// Aplica ou desfaz ajustes do modo Avançado pelo auxiliar de administrador, com ponto de restauração antes
/// (permissões `sistema.alterar` e `admin`).
#[tauri::command]
pub async fn ajustes_avancados(app: AppHandle, ids: Vec<String>, desfazer: bool) -> Result<(), String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "sistema.alterar")?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "admin")?;
    #[cfg(windows)]
    let (itens, novos) = plano(&crate::hardware::sistema::Windows, &ids, ler_anteriores(&pasta), desfazer)?;
    #[cfg(not(windows))]
    let (itens, novos): (Vec<(String, Option<u32>)>, Anteriores) = (Vec::new(), ler_anteriores(&pasta));
    if itens.is_empty() {
        return if cfg!(windows) { Ok(()) } else { Err("os ajustes só existem no Windows".into()) };
    }
    let acao = crate::admin::Acao::AjustesMaquina { itens, ponto: true };
    acao.validar()?;
    // Os anteriores vão primeiro para o disco: se algo falhar no meio, o desfazer ainda sabe o que pôr.
    if !desfazer {
        gravar_anteriores(&pasta, &novos)?;
    }
    let pedido = acao.clone();
    tauri::async_runtime::spawn_blocking(move || crate::admin::pedir(&pedido)).await.map_err(|e| e.to_string())??;
    if desfazer {
        gravar_anteriores(&pasta, &novos)?;
    }
    ponte::registrar(&pasta, MODULO, "admin", acao.resumo(), None).map(|_| ())
}

#[cfg(windows)]
mod sistema {
    use std::{ffi::OsStr, os::windows::ffi::OsStrExt};
    use windows_sys::Win32::System::Registry::{RegDeleteKeyValueW, RegSetKeyValueW, HKEY_LOCAL_MACHINE, REG_DWORD};

    fn largo(s: &str) -> Vec<u16> {
        OsStr::new(s).encode_wide().chain(Some(0)).collect()
    }

    /// Grava o DWORD na máquina (cria a chave se preciso), ou apaga o valor quando antes ele não existia.
    pub fn gravar(chave: &str, valor: &str, novo: Option<u32>) -> Result<(), String> {
        let (c, n) = (largo(chave), largo(valor));
        // SAFETY: cadeias terminadas em zero e um DWORD que vivem até o fim da chamada.
        let r = unsafe {
            match novo {
                Some(v) => RegSetKeyValueW(HKEY_LOCAL_MACHINE, c.as_ptr(), n.as_ptr(), REG_DWORD, (&v as *const u32).cast(), 4),
                None => RegDeleteKeyValueW(HKEY_LOCAL_MACHINE, c.as_ptr(), n.as_ptr()),
            }
        };
        if r == 0 || (novo.is_none() && r == 2) { Ok(()) } else { Err(format!("o Windows não deixou mudar {valor}")) }
    }
}

#[cfg(test)]
mod testes {
    use super::*;
    use std::collections::HashMap;

    #[derive(Default)]
    struct Falsa(HashMap<(String, String), u64>);
    impl Fonte for Falsa {
        fn texto(&self, _: &str, _: &str) -> Option<String> { None }
        fn numero(&self, c: &str, n: &str) -> Option<u64> { self.0.get(&(c.into(), n.into())).copied() }
        fn subchaves(&self, _: &str) -> Vec<String> { Vec::new() }
        fn nucleos(&self) -> (u32, u32) { (0, 0) }
        fn memoria(&self) -> (u64, u64) { (0, 0) }
    }

    #[test]
    fn so_politicas_da_lista_e_desfazer_volta_o_de_antes() {
        let mut f = Falsa::default();
        f.0.insert((AVANCADOS[0].4.into(), "AllowTelemetry".into()), 3);
        f.0.insert((AVANCADOS[2].4.into(), "AllowNewsAndInterests".into()), 0);
        let l = listar(&f, &Anteriores::new());
        assert_eq!(l.iter().map(|a| a.ativo).collect::<Vec<_>>(), [false, false, true, false]);
        let ids: Vec<String> = ["telemetria-minima", "widgets", "cortana"].map(String::from).to_vec();
        let (itens, ant) = plano(&f, &ids, Anteriores::new(), false).unwrap();
        assert_eq!(itens, vec![("telemetria-minima".into(), Some(1)), ("cortana".into(), Some(0))]);
        assert_eq!(ant.get("telemetria-minima"), Some(&Some(3)));
        assert_eq!(ant.get("cortana"), Some(&None));
        let (volta, resto) = plano(&f, &["telemetria-minima".to_string()], ant, true).unwrap();
        assert_eq!((volta, resto.len()), (vec![("telemetria-minima".into(), Some(3))], 1));
        assert!(plano(&f, &["widgets".to_string()], Anteriores::new(), true).is_err());
        assert!(validar(&[("apagar-tudo".into(), Some(1))]).is_err() && validar(&[]).is_err());
        assert!(validar(&[("cortana".into(), Some(0)), ("cortana".into(), None)]).is_err());
        assert!(AVANCADOS.iter().all(|a| a.4.starts_with(POLITICAS)));
    }
}
