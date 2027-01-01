//! Fixar janela no topo (SPEC-40 E042): Win+Ctrl+T deixa a janela da frente sempre por cima das outras, e o mesmo
//! atalho solta. Passa pela ponte da E007 (módulo `topo`, permissões `atalho` e `janelas`) e cada troca entra no
//! registro. Nada é gravado no programa da janela: ela só fica por cima enquanto estiver aberta ou até ser solta.

use std::sync::Mutex;

use serde::Serialize;
use tauri::{AppHandle, Manager, State};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, Shortcut};

use crate::ponte;

pub const MODULO: &str = "topo";
/// Janelas do próprio Windows que não se fixam: a área de trabalho e as barras de tarefas.
const DO_WINDOWS: [&str; 4] = ["Progman", "WorkerW", "Shell_TrayWnd", "Shell_SecondaryTrayWnd"];
const MAX_TITULO: usize = 60;

pub fn atalho() -> Shortcut {
    "Super+Control+KeyT".parse().expect("atalho interno do fixar no topo")
}

/// O atalho é do fixar no topo só quando foi este módulo que o registrou: se a bandeja já usa a mesma combinação
/// (E006), ela continua sendo da bandeja.
pub fn e_do_topo(app: &AppHandle, apertado: &Shortcut) -> bool {
    *apertado == atalho() && ligado(app)
}

fn ligado(app: &AppHandle) -> bool {
    app.try_state::<Fixadas>().and_then(|f| f.atalho.lock().ok().map(|a| *a)).unwrap_or(false)
}

pub fn pode_fixar(classe: &str) -> bool {
    !classe.is_empty() && !DO_WINDOWS.contains(&classe)
}

/// O título como aparece na tela e no registro: no máximo 60 letras, e um nome quando a janela não tem título.
pub fn titulo_curto(t: &str) -> String {
    let t = t.trim();
    if t.is_empty() {
        return "janela sem título".into();
    }
    let mut curto: String = t.chars().take(MAX_TITULO).collect();
    if t.chars().count() > MAX_TITULO {
        curto.push('…');
    }
    curto
}

/// Quem é dono da janela: o Windows pode reaproveitar o identificador de uma janela fechada para outra, e o
/// processo, o fio e a classe separam uma da outra.
#[derive(Clone, Debug, PartialEq, Default)]
pub struct Dono {
    pub processo: u32,
    pub fio: u32,
    pub classe: String,
}

/// A janela de agora é a mesma que foi fixada: sem dono (fechou) ou com outro dono (identificador reaproveitado), não é.
pub fn e_a_mesma(guardado: &Dono, agora: Option<&Dono>) -> bool {
    agora.is_some_and(|a| a.processo != 0 && a == guardado)
}

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Fixada {
    /// Identificador da janela no Windows, só enquanto ela existe.
    pub id: i64,
    pub titulo: String,
    #[serde(skip)]
    pub dono: Dono,
}

/// As janelas que o NordTool fixou, para a tela listar e soltar. O atalho em si funciona em qualquer janela.
#[derive(Default)]
pub struct Fixadas {
    janelas: Mutex<Vec<Fixada>>,
    atalho: Mutex<bool>,
}

/// Troca a lista depois de fixar (`fixou`) ou soltar a janela `id`.
pub fn anotar(lista: &mut Vec<Fixada>, id: i64, titulo: &str, dono: Option<Dono>, fixou: bool) {
    lista.retain(|f| f.id != id);
    if let (true, Some(dono)) = (fixou, dono) {
        lista.push(Fixada { id, titulo: titulo_curto(titulo), dono });
    }
}

fn pasta(app: &AppHandle) -> Result<std::path::PathBuf, String> {
    app.path().app_config_dir().map_err(|e| e.to_string())
}

/// Registra o Win+Ctrl+T quando a permissão `atalho` do módulo está ligada; outro programa (o PowerToys, por
/// exemplo) ou a própria bandeja com o mesmo atalho fica com ele, e a tela avisa.
pub fn registrar(app: &AppHandle) {
    app.manage(Fixadas::default());
    let ligar = pasta(app).is_ok_and(|p| ponte::exigir(&ponte::CATALOGO, &p, MODULO, "atalho").is_ok());
    aplicar(app, ligar);
}

/// Liga ou desliga o atalho na hora, também quando a permissão muda nas Configurações.
pub fn aplicar(app: &AppHandle, ligar: bool) {
    let Some(f) = app.try_state::<Fixadas>() else { return };
    let Ok(mut a) = f.atalho.lock() else { return };
    if *a && !ligar {
        let _ = app.global_shortcut().unregister(atalho());
        *a = false;
    } else if !*a && ligar {
        *a = app.global_shortcut().register(atalho()).is_ok();
    }
}

/// Fixa ou solta a janela `id` e anota no registro da ponte.
/// Com `esperado`, confere logo antes de mexer que a janela ainda é a que o NordTool fixou; se não for, tira da lista.
fn trocar(app: &AppHandle, id: i64, fixar: bool, esperado: Option<&Dono>) -> Result<(), String> {
    let p = pasta(app)?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "janelas")?;
    let dono = sistema::dono(id);
    let lista = app.try_state::<Fixadas>();
    if esperado.is_some_and(|e| !e_a_mesma(e, dono.as_ref())) {
        if let Some(l) = lista.as_ref().and_then(|f| f.janelas.lock().ok()).as_mut() {
            l.retain(|f| f.id != id);
        }
        return Err("essa janela já foi fechada; a lista foi atualizada".into());
    }
    let titulo = sistema::titulo(id);
    if !sistema::fixar(id, fixar) {
        return Err("o Windows não deixou mudar essa janela".into());
    }
    if let Some(l) = lista.as_ref().and_then(|f| f.janelas.lock().ok()).as_mut() {
        anotar(l, id, &titulo, dono, fixar);
    }
    let acao = if fixar { "Fixou no topo" } else { "Soltou do topo" };
    ponte::registrar(&p, MODULO, "janelas", format!("{acao}: {}", titulo_curto(&titulo)), None)?;
    Ok(())
}

/// O que o atalho faz: a janela da frente troca de estado (fixa se estava solta, solta se estava fixa).
pub fn alternar(app: &AppHandle) {
    // A permissão desligada nas Configurações já solta o atalho (aplicar); aqui é a trava para qualquer outro caminho.
    if pasta(app).map_or(true, |p| ponte::exigir(&ponte::CATALOGO, &p, MODULO, "atalho").is_err()) {
        return;
    }
    let Some(id) = sistema::frente() else { return };
    if pode_fixar(&sistema::classe(id)) {
        let _ = trocar(app, id, !sistema::no_topo(id), None);
    }
}

#[derive(Serialize)]
pub struct EstadoTopo {
    pub atalho: bool,
    pub janelas: Vec<Fixada>,
}

/// Se o atalho está valendo e as janelas que o NordTool fixou e que ainda estão abertas e por cima. Sem a permissão
/// `janelas`, não lê nenhum título.
#[tauri::command]
pub fn topo_estado(app: AppHandle, estado: State<'_, Fixadas>) -> Result<EstadoTopo, String> {
    let atalho = *estado.atalho.lock().map_err(|_| "estado travado")?;
    if pasta(&app).map_or(true, |p| ponte::exigir(&ponte::CATALOGO, &p, MODULO, "janelas").is_err()) {
        return Ok(EstadoTopo { atalho, janelas: Vec::new() });
    }
    let mut l = estado.janelas.lock().map_err(|_| "estado travado")?;
    l.retain(|f| e_a_mesma(&f.dono, sistema::dono(f.id).as_ref()) && sistema::no_topo(f.id));
    Ok(EstadoTopo { atalho, janelas: l.clone() })
}

/// Solta uma janela que o NordTool fixou. Outras janelas, e identificador reaproveitado, não são mexidos por aqui.
#[tauri::command]
pub fn topo_soltar(app: AppHandle, estado: State<'_, Fixadas>, id: i64) -> Result<(), String> {
    let dono = estado.janelas.lock().map_err(|_| "estado travado")?.iter().find(|f| f.id == id).map(|f| f.dono.clone());
    let dono = dono.ok_or("essa janela não foi fixada pelo NordTool")?;
    trocar(&app, id, false, Some(&dono))
}

#[cfg(windows)]
mod sistema {
    use windows_sys::Win32::Foundation::HWND;
    use windows_sys::Win32::UI::WindowsAndMessaging::{
        GetClassNameW, GetForegroundWindow, GetWindowLongPtrW, GetWindowTextW, GetWindowThreadProcessId, IsWindow, SetWindowPos, GWL_EXSTYLE,
        HWND_NOTOPMOST, HWND_TOPMOST, SWP_NOACTIVATE, SWP_NOMOVE, SWP_NOSIZE, WS_EX_TOPMOST,
    };

    fn h(id: i64) -> HWND {
        id as isize as HWND
    }

    pub fn frente() -> Option<i64> {
        let j = unsafe { GetForegroundWindow() };
        (!j.is_null()).then_some(j as isize as i64)
    }

    fn texto(ler: impl Fn(&mut [u16]) -> i32) -> String {
        let mut b = [0u16; 256];
        let n = ler(&mut b).clamp(0, b.len() as i32) as usize;
        String::from_utf16_lossy(&b[..n])
    }

    pub fn classe(id: i64) -> String {
        texto(|b| unsafe { GetClassNameW(h(id), b.as_mut_ptr(), b.len() as i32) })
    }

    pub fn titulo(id: i64) -> String {
        texto(|b| unsafe { GetWindowTextW(h(id), b.as_mut_ptr(), b.len() as i32) })
    }

    pub fn dono(id: i64) -> Option<super::Dono> {
        let mut processo = 0u32;
        // SAFETY: só lê o dono da janela; identificador inválido devolve 0.
        let fio = unsafe { if IsWindow(h(id)) == 0 { 0 } else { GetWindowThreadProcessId(h(id), &mut processo) } };
        (fio != 0).then(|| super::Dono { processo, fio, classe: classe(id) })
    }

    pub fn no_topo(id: i64) -> bool {
        (unsafe { GetWindowLongPtrW(h(id), GWL_EXSTYLE) } as u32 & WS_EX_TOPMOST) != 0
    }

    pub fn fixar(id: i64, sim: bool) -> bool {
        let depois = if sim { HWND_TOPMOST } else { HWND_NOTOPMOST };
        unsafe { SetWindowPos(h(id), depois, 0, 0, 0, 0, SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE) != 0 }
    }
}

/// Fora do Windows não há janela para fixar; o resto do módulo compila igual para os testes.
#[cfg(not(windows))]
mod sistema {
    pub fn frente() -> Option<i64> {
        None
    }
    pub fn classe(_: i64) -> String {
        String::new()
    }
    pub fn titulo(_: i64) -> String {
        String::new()
    }
    pub fn dono(_: i64) -> Option<super::Dono> {
        None
    }
    pub fn no_topo(_: i64) -> bool {
        false
    }
    pub fn fixar(_: i64, _: bool) -> bool {
        false
    }
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn area_de_trabalho_e_barra_nao_se_fixam() {
        assert!(!pode_fixar("Progman"));
        assert!(!pode_fixar("Shell_TrayWnd"));
        assert!(!pode_fixar(""));
        assert!(pode_fixar("Notepad"));
    }

    #[test]
    fn titulo_curto_corta_e_nomeia() {
        assert_eq!(titulo_curto("  "), "janela sem título");
        assert_eq!(titulo_curto("Planilha"), "Planilha");
        let longo = "á".repeat(70);
        assert_eq!(titulo_curto(&longo).chars().count(), 61);
        assert!(titulo_curto(&longo).ends_with('…'));
    }

    #[test]
    fn anotar_troca_sem_repetir() {
        let d = || Some(Dono { processo: 1, fio: 2, classe: "Notepad".into() });
        let mut l = Vec::new();
        anotar(&mut l, 7, "A", d(), true);
        anotar(&mut l, 7, "A de novo", d(), true);
        anotar(&mut l, 9, "B", d(), true);
        anotar(&mut l, 11, "sem dono", None, true);
        assert_eq!(l.len(), 2);
        assert_eq!(l[0].titulo, "A de novo");
        anotar(&mut l, 7, "", None, false);
        assert_eq!(l.iter().map(|f| f.id).collect::<Vec<_>>(), vec![9]);
    }

    #[test]
    fn identificador_reaproveitado_nao_e_a_mesma_janela() {
        let fixada = Dono { processo: 40, fio: 41, classe: "Notepad".into() };
        assert!(e_a_mesma(&fixada, Some(&fixada.clone())));
        // Fechou e o Windows deu o mesmo número para a janela de outro programa, de outro fio ou de outra classe.
        assert!(!e_a_mesma(&fixada, Some(&Dono { processo: 77, ..fixada.clone() })));
        assert!(!e_a_mesma(&fixada, Some(&Dono { fio: 78, ..fixada.clone() })));
        assert!(!e_a_mesma(&fixada, Some(&Dono { classe: "Chrome_WidgetWin_1".into(), ..fixada.clone() })));
        assert!(!e_a_mesma(&fixada, None));
        assert!(!e_a_mesma(&Dono::default(), Some(&Dono::default())));
    }

    #[test]
    fn atalho_e_do_modulo() {
        assert_ne!(atalho(), "Alt+Space".parse::<Shortcut>().unwrap());
    }

    #[test]
    fn modulo_registrado_na_ponte() {
        let m = &ponte::CATALOGO.modulos[MODULO];
        assert_eq!(m.etapa, "E042");
        assert_eq!(m.permissoes, vec!["atalho", "janelas"]);
    }
}
