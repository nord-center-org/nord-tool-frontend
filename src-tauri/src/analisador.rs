//! Analisador de disco (SPEC-40 E024): mapa por tamanho e maiores arquivos de uma pasta da pessoa.
//!
//! Só lê (`arq.ler` do módulo `analisador`): não apaga, não move e não abre nada. Anda só dentro das pastas da
//! pessoa do explorador (E019), não segue atalhos nem pontos de junção e para no teto de itens, no teto de tempo
//! ou quando a pessoa aperta Parar. Pasta que o Windows não deixa ler entra na conta de "sem acesso".

use std::{
    fs,
    path::Path,
    sync::atomic::{AtomicU64, Ordering},
    time::{Duration, Instant},
};

use serde::Serialize;
use tauri::{AppHandle, Manager};

use crate::{arquivos, explorador, ponte};

pub const MODULO: &str = "analisador";

#[derive(Clone, Copy, Debug)]
pub struct Limites {
    pub itens: u64,
    pub tempo: Duration,
    /// Quantos níveis de pasta o mapa guarda (o tamanho conta tudo abaixo, mesmo além deste nível).
    pub niveis: usize,
    /// Quantos filhos cada pasta do mapa guarda; o resto vira um bloco "outros".
    pub filhos: usize,
    pub maiores: usize,
}

pub const PADRAO: Limites = Limites { itens: 500_000, tempo: Duration::from_secs(120), niveis: 3, filhos: 40, maiores: 50 };

/// Um bloco do mapa: arquivo, pasta (com os maiores filhos) ou "outros" (os menores juntos, `caminho` vazio).
#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Bloco {
    pub nome: String,
    pub caminho: String,
    pub pasta: bool,
    pub tamanho: u64,
    pub filhos: Vec<Bloco>,
}

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Arquivo {
    pub nome: String,
    pub caminho: String,
    pub tamanho: u64,
}

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Analise {
    pub raiz: Bloco,
    pub maiores: Vec<Arquivo>,
    pub itens: u64,
    pub sem_acesso: u64,
    /// Parou antes de ler tudo (teto de itens ou de tempo, ou Parar): os tamanhos são o mínimo.
    pub cortada: bool,
}

/// Sobe a cada Parar; a análise em curso para quando o número muda depois que ela começou.
static GERACAO: AtomicU64 = AtomicU64::new(0);

struct Conta<'a> {
    lim: &'a Limites,
    inicio: Instant,
    geracao: u64,
    itens: u64,
    sem_acesso: u64,
    cortada: bool,
    maiores: Vec<Arquivo>,
}

impl Conta<'_> {
    fn deve_parar(&mut self) -> bool {
        if !self.cortada && (self.itens >= self.lim.itens || self.inicio.elapsed() > self.lim.tempo || GERACAO.load(Ordering::SeqCst) != self.geracao) {
            self.cortada = true;
        }
        self.cortada
    }

    fn guardar_maior(&mut self, a: Arquivo) {
        let pos = self.maiores.partition_point(|m| m.tamanho >= a.tamanho);
        if pos < self.lim.maiores {
            self.maiores.insert(pos, a);
            self.maiores.truncate(self.lim.maiores);
        }
    }
}

fn nome_de(p: &Path) -> String {
    p.file_name().map_or_else(|| p.to_string_lossy().into_owned(), |n| n.to_string_lossy().into_owned())
}

/// Soma a pasta e guarda, até `nivel`, os maiores filhos; abaixo disso só o tamanho.
fn percorrer(p: &Path, nivel: usize, conta: &mut Conta) -> Bloco {
    let mut bloco = Bloco { nome: nome_de(p), caminho: p.to_string_lossy().into_owned(), pasta: true, tamanho: 0, filhos: Vec::new() };
    let Ok(entradas) = fs::read_dir(p) else {
        conta.sem_acesso += 1;
        return bloco;
    };
    for entrada in entradas {
        if conta.deve_parar() {
            break;
        }
        let Ok(entrada) = entrada else {
            conta.sem_acesso += 1;
            continue;
        };
        // Sem seguir o atalho: symlink_metadata, e atalhos e pontos de junção ficam de fora.
        let Ok(meta) = fs::symlink_metadata(entrada.path()) else {
            conta.sem_acesso += 1;
            continue;
        };
        if meta.file_type().is_symlink() {
            continue;
        }
        conta.itens += 1;
        let caminho = entrada.path();
        let filho = if meta.is_dir() {
            percorrer(&caminho, nivel + 1, conta)
        } else {
            let a = Arquivo { nome: nome_de(&caminho), caminho: caminho.to_string_lossy().into_owned(), tamanho: meta.len() };
            conta.guardar_maior(a.clone());
            Bloco { nome: a.nome, caminho: a.caminho, pasta: false, tamanho: a.tamanho, filhos: Vec::new() }
        };
        bloco.tamanho += filho.tamanho;
        if nivel < conta.lim.niveis {
            bloco.filhos.push(filho);
        }
    }
    agrupar(&mut bloco, conta.lim.filhos);
    bloco
}

/// Maiores primeiro; além de `max`, os menores viram um bloco "outros".
fn agrupar(b: &mut Bloco, max: usize) {
    b.filhos.sort_by(|x, y| y.tamanho.cmp(&x.tamanho).then_with(|| x.nome.cmp(&y.nome)));
    if b.filhos.len() > max {
        let resto: Vec<Bloco> = b.filhos.split_off(max.saturating_sub(1));
        let tamanho = resto.iter().map(|r| r.tamanho).sum();
        b.filhos.push(Bloco { nome: format!("{} outros itens", resto.len()), caminho: String::new(), pasta: false, tamanho, filhos: Vec::new() });
    }
}

pub fn analisar(caminho: &str, pastas: &[std::path::PathBuf], lim: &Limites) -> Result<Analise, String> {
    let (real, _) = explorador::conferir_pasta(caminho, pastas)?;
    let mut conta = Conta { lim, inicio: Instant::now(), geracao: GERACAO.load(Ordering::SeqCst), itens: 0, sem_acesso: 0, cortada: false, maiores: Vec::new() };
    let raiz = percorrer(&real, 0, &mut conta);
    Ok(Analise { raiz, maiores: conta.maiores, itens: conta.itens, sem_acesso: conta.sem_acesso, cortada: conta.cortada })
}

/// As pastas da pessoa que dá para analisar, com o nome amigável do explorador (permissão `arq.ler`).
#[tauri::command]
pub fn analisador_raizes(app: AppHandle) -> Result<Vec<explorador::Raiz>, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "arq.ler")?;
    Ok(explorador::raizes(&arquivos::pastas_da_pessoa()))
}

/// Analisa uma pasta da pessoa (permissão `arq.ler`), fora da linha da tela.
#[tauri::command]
pub async fn analisador_analisar(app: AppHandle, caminho: String) -> Result<Analise, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "arq.ler")?;
    tauri::async_runtime::spawn_blocking(move || analisar(&caminho, &arquivos::pastas_da_pessoa(), &PADRAO)).await.map_err(|e| e.to_string())?
}

/// Para a análise em curso; o que já foi lido volta marcado como cortado.
#[tauri::command]
pub fn analisador_parar() {
    GERACAO.fetch_add(1, Ordering::SeqCst);
}

#[cfg(test)]
mod testes {
    use super::*;

    fn pasta(nome: &str) -> std::path::PathBuf {
        let p = std::env::temp_dir().join(format!("nordtool-analisador-{nome}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&p);
        fs::create_dir_all(&p).unwrap();
        fs::canonicalize(&p).unwrap()
    }

    #[test]
    fn soma_mapa_e_maiores_sem_mexer_em_nada() {
        let p = pasta("soma");
        fs::create_dir_all(p.join("Obra").join("Next")).unwrap();
        fs::write(p.join("Obra").join("Next").join("planta.dwg"), vec![0u8; 3000]).unwrap();
        fs::write(p.join("Obra").join("memorial.pdf"), vec![0u8; 1000]).unwrap();
        fs::write(p.join("nota.txt"), b"abc").unwrap();
        let a = analisar(&p.to_string_lossy(), std::slice::from_ref(&p), &PADRAO).unwrap();
        assert_eq!((a.raiz.tamanho, a.itens, a.sem_acesso, a.cortada), (4003, 5, 0, false));
        assert_eq!(a.raiz.filhos.iter().map(|f| (f.nome.as_str(), f.tamanho)).collect::<Vec<_>>(), [("Obra", 4000), ("nota.txt", 3)]);
        assert_eq!(a.maiores.iter().map(|m| m.nome.as_str()).collect::<Vec<_>>(), ["planta.dwg", "memorial.pdf", "nota.txt"]);
        // Com um nível só, a pasta fica sem filhos no mapa, mas o tamanho conta tudo.
        let raso = analisar(&p.to_string_lossy(), std::slice::from_ref(&p), &Limites { niveis: 1, ..PADRAO }).unwrap();
        assert!(raso.raiz.filhos[0].filhos.is_empty() && raso.raiz.filhos[0].tamanho == 4000);
        assert!(p.join("Obra").join("Next").join("planta.dwg").is_file(), "nada foi apagado");
        let _ = fs::remove_dir_all(&p);
    }

    #[test]
    fn junta_os_menores_e_para_no_teto() {
        let p = pasta("teto");
        for i in 0..10u8 {
            fs::write(p.join(format!("a{i}.bin")), vec![0u8; usize::from(i) + 1]).unwrap();
        }
        let a = analisar(&p.to_string_lossy(), std::slice::from_ref(&p), &Limites { filhos: 4, ..PADRAO }).unwrap();
        assert_eq!(a.raiz.filhos.len(), 4);
        assert_eq!(a.raiz.filhos[3].nome, "7 outros itens");
        assert_eq!(a.raiz.filhos[3].tamanho, (1..=7).sum::<u64>());
        assert!(a.raiz.filhos[3].caminho.is_empty());
        let curto = analisar(&p.to_string_lossy(), std::slice::from_ref(&p), &Limites { itens: 3, ..PADRAO }).unwrap();
        assert!(curto.cortada && curto.itens == 3);
        let _ = fs::remove_dir_all(&p);
    }

    #[test]
    fn recusa_fora_das_pastas_e_nao_segue_atalho() {
        let p = pasta("fora");
        let fora = pasta("fora-alvo");
        fs::write(fora.join("grande.bin"), vec![0u8; 5000]).unwrap();
        assert!(analisar(&fora.to_string_lossy(), std::slice::from_ref(&p), &PADRAO).is_err());
        #[cfg(unix)]
        {
            std::os::unix::fs::symlink(&fora, p.join("atalho")).unwrap();
            let a = analisar(&p.to_string_lossy(), std::slice::from_ref(&p), &PADRAO).unwrap();
            assert_eq!((a.raiz.tamanho, a.itens), (0, 0), "o atalho não conta");
        }
        let _ = fs::remove_dir_all(&p);
        let _ = fs::remove_dir_all(&fora);
    }
}
