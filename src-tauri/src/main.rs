// Sem janela de console no Windows em release.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    // Auxiliar de administrador (E008): o Windows abriu o exe elevado só para uma ação da lista; sem janela.
    let args: Vec<String> = std::env::args().collect();
    if let Some(i) = args.iter().position(|a| a == nordtool_exe_lib::ARG_AUXILIAR) {
        std::process::exit(nordtool_exe_lib::rodar_auxiliar(args.get(i + 1).map(String::as_str)));
    }
    nordtool_exe_lib::run();
}
