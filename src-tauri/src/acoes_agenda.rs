//! Atalhos e ações, parte 2 (SPEC-40 E063): a agenda. Uma ação de abrir pode rodar num horário, nos dias da semana
//! escolhidos, enquanto o NordTool está aberto (também na bandeja). Digitar não entra na agenda: escreveria no
//! programa que estivesse na frente na hora, sem ninguém olhando. Cada vez que roda entra no registro da ponte.

use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, Ordering};

use serde::{Deserialize, Serialize};

use crate::acoes::Acao;

static LIGADA: AtomicBool = AtomicBool::new(false);

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
pub struct Agenda {
    hora: u8,
    minuto: u8,
    /// 0 = domingo … 6 = sábado, como o Windows conta.
    dias: Vec<u8>,
}

pub fn validar(a: &Agenda, acao: &Acao) -> Result<(), String> {
    if matches!(acao, Acao::Digitar { .. }) {
        return Err("a agenda só abre programas, pastas, arquivos e sites; digitar fica no atalho".into());
    }
    if a.hora > 23 || a.minuto > 59 {
        return Err("horário inválido".into());
    }
    let mut d = a.dias.clone();
    d.sort_unstable();
    d.dedup();
    if d.is_empty() || d.len() != a.dias.len() || d.iter().any(|&x| x > 6) {
        return Err("escolha os dias da semana da agenda".into());
    }
    Ok(())
}

/// O minuto da semana (0 a 10079) em que a agenda vale no dia `dia`, ou `None` se não vale nesse dia.
pub fn minuto_da_semana(a: &Agenda, dia: u8) -> Option<u32> {
    a.dias.contains(&dia).then(|| u32::from(dia) * 1440 + u32::from(a.hora) * 60 + u32::from(a.minuto))
}

/// Liga a linha da agenda uma vez só: confere a cada 15 segundos e roda o que vale neste minuto, uma vez por minuto.
pub fn ligar(pasta: PathBuf) {
    if LIGADA.swap(true, Ordering::SeqCst) {
        return;
    }
    std::thread::spawn(move || {
        let mut feitos: Vec<(String, u32)> = Vec::new();
        loop {
            if let Some((dia, agora)) = sistema::agora() {
                feitos.retain(|(_, m)| *m == agora);
                for i in crate::acoes::ler(&pasta) {
                    let Some(a) = &i.agenda else { continue };
                    if minuto_da_semana(a, dia) == Some(agora) && !feitos.iter().any(|(n, _)| *n == i.nome) {
                        feitos.push((i.nome.clone(), agora));
                        let _ = crate::acoes::rodar(&pasta, &i, "pela agenda");
                    }
                }
            }
            std::thread::sleep(std::time::Duration::from_secs(15));
        }
    });
}

#[cfg(windows)]
mod sistema {
    use windows_sys::Win32::System::SystemInformation::GetLocalTime;

    /// O dia da semana e o minuto da semana na hora do Windows.
    pub fn agora() -> Option<(u8, u32)> {
        // SAFETY: só preenche uma estrutura local.
        let t = unsafe {
            let mut t = std::mem::zeroed();
            GetLocalTime(&mut t);
            t
        };
        let dia = t.wDayOfWeek as u8;
        (dia <= 6).then(|| (dia, u32::from(dia) * 1440 + u32::from(t.wHour) * 60 + u32::from(t.wMinute)))
    }
}

#[cfg(not(windows))]
mod sistema {
    pub fn agora() -> Option<(u8, u32)> { None }
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn agenda_so_abre_e_nos_dias_certos() {
        let a = Agenda { hora: 7, minuto: 30, dias: vec![1, 2, 3, 4, 5] };
        let abrir = Acao::Abrir { alvo: "https://nordtool.com.br".into() };
        assert!(validar(&a, &abrir).is_ok());
        assert!(validar(&a, &Acao::Digitar { texto: "oi".into() }).unwrap_err().contains("digitar"));
        assert!(validar(&Agenda { hora: 24, ..a.clone() }, &abrir).is_err());
        assert!(validar(&Agenda { dias: vec![], ..a.clone() }, &abrir).is_err());
        assert!(validar(&Agenda { dias: vec![1, 1], ..a.clone() }, &abrir).is_err());
        assert!(validar(&Agenda { dias: vec![7], ..a.clone() }, &abrir).is_err());
        assert_eq!(minuto_da_semana(&a, 1), Some(1440 + 450));
        assert_eq!(minuto_da_semana(&a, 0), None);
    }
}
