//! Ponte segura entre a tela e o sistema (SPEC-40 E007).
//!
//! - **Permissão por função:** `ponte.json` diz, para cada módulo do exe, a etapa e as permissões registradas para ela
//!   em `embalagem-e-permissoes.md` (E002). A ponte recusa uma permissão que não está registrada para o módulo, e a
//!   pessoa pode desligar qualquer uma nas Configurações (`desligadas.json`).
//! - **Lista fechada de motores:** só roda motor que está em `ponte.json`, com o sha256 conferido antes (contrato E011).
//! - **Registro e desfazer:** cada ação do exe entra em `registro.jsonl`, com o jeito de desfazer quando existe.

use std::{
    collections::BTreeMap,
    fs,
    io::Read,
    path::{Path, PathBuf},
    sync::LazyLock,
    time::{SystemTime, UNIX_EPOCH},
};

use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};

/// A lista fechada da E002, igual a `scripts/motores/contrato.mjs`.
pub const PERMISSOES: [&str; 24] = [
    "arq.ler", "arq.escrever", "arq.lixeira", "nuvem", "rede", "rede.local", "cofre", "tela", "midia", "clip", "entrada",
    "atalho", "janelas", "processos", "sistema.ler", "sistema.alterar", "admin", "motor", "usb", "navegador",
    "android.notificacao", "android.acessibilidade", "android.sobrepor", "android.servico",
];
const MAX_REGISTRO: usize = 500;

#[derive(Deserialize, Serialize, Clone)]
pub struct Modulo {
    pub etapa: String,
    pub nome: String,
    pub permissoes: Vec<String>,
}

#[derive(Deserialize, Clone)]
pub struct Motor {
    pub id: String,
    pub versao: String,
    pub sha256: String,
    pub executavel: String,
}

#[derive(Deserialize)]
pub struct Catalogo {
    pub modulos: BTreeMap<String, Modulo>,
    pub motores: Vec<Motor>,
}

pub static CATALOGO: LazyLock<Catalogo> =
    LazyLock::new(|| serde_json::from_str(include_str!("../ponte.json")).expect("ponte.json inválido"));

fn caminho_relativo_seguro(p: &str) -> bool {
    let caminho = Path::new(p);
    !p.is_empty() && caminho.is_relative() && caminho.components().all(|c| matches!(c, std::path::Component::Normal(_)))
}

/// O que o teste e o CI conferem no `ponte.json`: só permissões da lista e motores com hash e caminho bem formados.
pub fn validar_catalogo(c: &Catalogo) -> Result<(), String> {
    for (id, m) in &c.modulos {
        if let Some(p) = m.permissoes.iter().find(|p| !PERMISSOES.contains(&p.as_str())) {
            return Err(format!("módulo {id}: permissão {p} fora da lista da E002"));
        }
    }
    for m in &c.motores {
        if m.sha256.len() != 64 || !m.sha256.chars().all(|ch| ch.is_ascii_hexdigit() && !ch.is_ascii_uppercase()) {
            return Err(format!("motor {}: sha256 inválido", m.id));
        }
        if !caminho_relativo_seguro(&m.executavel) {
            return Err(format!("motor {}: executável precisa ser caminho relativo dentro da pasta", m.id));
        }
    }
    Ok(())
}

fn ler_json<T: for<'a> Deserialize<'a> + Default>(arquivo: &Path) -> T {
    fs::read_to_string(arquivo).ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or_default()
}

fn chave(modulo: &str, permissao: &str) -> String {
    format!("{modulo}:{permissao}")
}

pub fn desligadas(pasta: &Path) -> Vec<String> {
    ler_json(&pasta.join("desligadas.json"))
}

/// Libera a permissão só se ela está registrada para o módulo e a pessoa não a desligou.
pub fn exigir(c: &Catalogo, pasta: &Path, modulo: &str, permissao: &str) -> Result<(), String> {
    let m = c.modulos.get(modulo).ok_or_else(|| format!("o módulo {modulo} não está na ponte"))?;
    if !m.permissoes.iter().any(|p| p == permissao) {
        return Err(format!("a permissão {permissao} não está registrada para {} ({})", m.nome, m.etapa));
    }
    if desligadas(pasta).contains(&chave(modulo, permissao)) {
        return Err(format!("você desligou a permissão {permissao} de {} nas Configurações", m.nome));
    }
    Ok(())
}

pub fn definir(c: &Catalogo, pasta: &Path, modulo: &str, permissao: &str, ligada: bool) -> Result<(), String> {
    let registrada = c.modulos.get(modulo).is_some_and(|m| m.permissoes.iter().any(|p| p == permissao));
    if !registrada {
        return Err(format!("a permissão {permissao} não está registrada para {modulo}"));
    }
    let mut lista = desligadas(pasta);
    lista.retain(|k| k != &chave(modulo, permissao));
    if !ligada {
        lista.push(chave(modulo, permissao));
    }
    gravar(&pasta.join("desligadas.json"), &serde_json::to_string_pretty(&lista).map_err(|e| e.to_string())?)
}

fn gravar(arquivo: &Path, texto: &str) -> Result<(), String> {
    if let Some(p) = arquivo.parent() {
        fs::create_dir_all(p).map_err(|e| e.to_string())?;
    }
    fs::write(arquivo, texto).map_err(|e| e.to_string())
}

/// Confere o motor da lista fechada pelo sha256 e devolve o caminho do executável, sempre dentro da pasta dele.
pub fn conferir_motor(motor: &Motor, pasta_motores: &Path) -> Result<PathBuf, String> {
    if !caminho_relativo_seguro(&motor.executavel) {
        return Err(format!("motor {}: caminho do executável recusado", motor.id));
    }
    let caminho = pasta_motores.join(&motor.id).join(&motor.executavel);
    let mut arquivo = fs::File::open(&caminho).map_err(|_| format!("motor {} não está instalado", motor.id))?;
    let mut hash = Sha256::new();
    let mut bloco = [0u8; 64 * 1024];
    loop {
        let n = arquivo.read(&mut bloco).map_err(|e| e.to_string())?;
        if n == 0 {
            break;
        }
        hash.update(&bloco[..n]);
    }
    let obtido: String = hash.finalize().iter().map(|b| format!("{b:02x}")).collect();
    if obtido != motor.sha256 {
        return Err(format!("motor {} {}: o arquivo não confere com o hash da lista", motor.id, motor.versao));
    }
    Ok(caminho)
}

/// Como desfazer uma ação. Lista fechada: cada etapa que grava algo acrescenta o seu tipo aqui.
#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
#[serde(tag = "tipo", rename_all = "kebab-case")]
pub enum Desfazer {
    Atalho { anterior: Option<String> },
    Inicio { anterior: bool },
    /// E019: volta `para` ao lugar `de` (mover e renomear no explorador). `marca` confere que é o mesmo item.
    Mover { de: String, para: String, #[serde(default)] marca: Option<Marca> },
    /// E019: manda para a lixeira a cópia feita pelo explorador. `marca` confere que a cópia não mudou.
    Copia { caminho: String, #[serde(default)] marca: Option<Marca> },
    /// E020: volta o menu de contexto dos compactados como estava (`anterior` = ligado antes).
    Menu { anterior: bool },
}

/// O objeto no disco: volume e número do arquivo no Windows (dispositivo e inode nos outros sistemas).
#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq, Eq)]
pub struct Id {
    pub volume: u64,
    pub indice: u64,
}

/// Identidade de um item no momento da ação (E019): sem ela, ou se ela mudou, o desfazer recusa, para não mexer
/// num item diferente que passou a ocupar o mesmo caminho. `arvore` é o sha256 de cada item (caminho, objeto,
/// tamanho e data) numa cópia; vazio em mover e renomear, onde vale só o objeto.
#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, Eq)]
pub struct Marca {
    pub id: Id,
    pub arvore: String,
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
pub struct Entrada {
    pub id: u64,
    /// Segundos desde 1970 (UTC).
    pub quando: u64,
    pub modulo: String,
    pub permissao: String,
    pub resumo: String,
    pub desfazer: Option<Desfazer>,
    #[serde(default)]
    pub desfeita: bool,
}

fn arquivo_registro(pasta: &Path) -> PathBuf {
    pasta.join("registro.jsonl")
}

/// Do mais novo para o mais antigo. Linha estragada é ignorada.
pub fn ler_registro(pasta: &Path) -> Vec<Entrada> {
    let texto = fs::read_to_string(arquivo_registro(pasta)).unwrap_or_default();
    let mut v: Vec<Entrada> = texto.lines().filter_map(|l| serde_json::from_str(l).ok()).collect();
    v.reverse();
    v
}

fn gravar_registro(pasta: &Path, mais_novo_primeiro: &[Entrada]) -> Result<(), String> {
    let mut linhas = Vec::new();
    for e in mais_novo_primeiro.iter().take(MAX_REGISTRO).rev() {
        linhas.push(serde_json::to_string(e).map_err(|e| e.to_string())?);
    }
    gravar(&arquivo_registro(pasta), &(linhas.join("\n") + "\n"))
}

pub fn registrar(pasta: &Path, modulo: &str, permissao: &str, resumo: String, desfazer: Option<Desfazer>) -> Result<Entrada, String> {
    let agora = SystemTime::now().duration_since(UNIX_EPOCH).map_err(|e| e.to_string())?;
    let mut v = ler_registro(pasta);
    let id = v.first().map_or(0, |e| e.id).max(agora.as_millis() as u64 - 1) + 1;
    let entrada = Entrada { id, quando: agora.as_secs(), modulo: modulo.into(), permissao: permissao.into(), resumo, desfazer, desfeita: false };
    v.insert(0, entrada.clone());
    gravar_registro(pasta, &v)?;
    Ok(entrada)
}

/// A entrada que pode ser desfeita agora; o chamador aplica o `Desfazer` e depois chama `marcar_desfeita`.
pub fn para_desfazer(pasta: &Path, id: u64) -> Result<Entrada, String> {
    let e = ler_registro(pasta).into_iter().find(|e| e.id == id).ok_or("essa ação não está mais no registro")?;
    if e.desfeita {
        return Err("essa ação já foi desfeita".into());
    }
    if e.desfazer.is_none() {
        return Err("essa ação não tem como ser desfeita".into());
    }
    Ok(e)
}

pub fn marcar_desfeita(pasta: &Path, id: u64) -> Result<(), String> {
    let mut v = ler_registro(pasta);
    v.iter_mut().filter(|e| e.id == id).for_each(|e| e.desfeita = true);
    gravar_registro(pasta, &v)
}

#[cfg(test)]
mod testes {
    use super::*;

    fn pasta(nome: &str) -> PathBuf {
        let p = std::env::temp_dir().join(format!("nordtool-ponte-{nome}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&p);
        p
    }

    #[test]
    fn catalogo_do_exe_e_valido() {
        validar_catalogo(&CATALOGO).unwrap();
        assert_eq!(PERMISSOES.len(), 24);
    }

    #[test]
    fn so_libera_o_registrado_e_o_que_a_pessoa_nao_desligou() {
        let p = pasta("exigir");
        assert!(exigir(&CATALOGO, &p, "exe", "atalho").is_ok());
        assert!(exigir(&CATALOGO, &p, "exe", "tela").unwrap_err().contains("não está registrada"));
        assert!(exigir(&CATALOGO, &p, "outro", "atalho").is_err());
        definir(&CATALOGO, &p, "exe", "atalho", false).unwrap();
        assert!(exigir(&CATALOGO, &p, "exe", "atalho").unwrap_err().contains("desligou"));
        definir(&CATALOGO, &p, "exe", "atalho", true).unwrap();
        assert!(exigir(&CATALOGO, &p, "exe", "atalho").is_ok());
        assert!(definir(&CATALOGO, &p, "exe", "tela", false).is_err());
        let _ = fs::remove_dir_all(&p);
    }

    #[test]
    fn companheiro_do_celular_so_usa_nuvem() {
        let p = pasta("companheiro");
        assert!(exigir(&CATALOGO, &p, "companheiro", "nuvem").is_ok());
        assert!(exigir(&CATALOGO, &p, "companheiro", "janelas").unwrap_err().contains("não está registrada"));
        definir(&CATALOGO, &p, "companheiro", "nuvem", false).unwrap();
        assert!(exigir(&CATALOGO, &p, "companheiro", "nuvem").unwrap_err().contains("desligou"));
        let _ = fs::remove_dir_all(&p);
    }

    #[test]
    fn motor_so_passa_com_o_hash_certo_e_dentro_da_pasta() {
        let p = pasta("motor");
        fs::create_dir_all(p.join("eco")).unwrap();
        fs::write(p.join("eco/eco.exe"), b"abc").unwrap();
        let hash_abc = "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad";
        let motor = |sha: &str, exe: &str| Motor { id: "eco".into(), versao: "1".into(), sha256: sha.into(), executavel: exe.into() };
        assert!(conferir_motor(&motor(hash_abc, "eco.exe"), &p).is_ok());
        assert!(conferir_motor(&motor(&"0".repeat(64), "eco.exe"), &p).unwrap_err().contains("não confere"));
        assert!(conferir_motor(&motor(hash_abc, "../eco/eco.exe"), &p).unwrap_err().contains("recusado"));
        let cat = Catalogo { modulos: BTreeMap::new(), motores: vec![motor("ABC", "eco.exe")] };
        assert!(validar_catalogo(&cat).is_err());
        let _ = fs::remove_dir_all(&p);
    }

    #[test]
    fn registro_guarda_desfaz_uma_vez_e_ignora_linha_estragada() {
        let p = pasta("registro");
        let a = registrar(&p, "exe", "atalho", "Trocou o atalho".into(), Some(Desfazer::Atalho { anterior: None })).unwrap();
        let b = registrar(&p, "exe", "atalho", "Sem volta".into(), None).unwrap();
        assert!(b.id > a.id);
        assert_eq!(ler_registro(&p)[0].id, b.id);
        assert!(para_desfazer(&p, b.id).unwrap_err().contains("não tem como"));
        assert_eq!(para_desfazer(&p, a.id).unwrap().desfazer, Some(Desfazer::Atalho { anterior: None }));
        marcar_desfeita(&p, a.id).unwrap();
        assert!(para_desfazer(&p, a.id).unwrap_err().contains("já foi"));
        fs::write(arquivo_registro(&p), format!("{{ estragado\n{}\n", serde_json::to_string(&a).unwrap())).unwrap();
        assert_eq!(ler_registro(&p).len(), 1);
        let _ = fs::remove_dir_all(&p);
    }
}
