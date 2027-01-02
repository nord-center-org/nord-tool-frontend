//! Casca do NordTool para Windows (SPEC-40 E001). A tela é o mesmo build do Web, embutido no exe;
//! o lado nativo expõe o cofre do Windows (E001) e a bandeja, o início com o Windows e o atalho global (E006).
//! Toda função nova passa pela ponte segura da E007 (`ponte.rs`): permissão por módulo, registro e desfazer.

mod acoes;
mod acoes_agenda;
mod admin;
mod ajustes;
mod analisador;
mod arquivos;
mod autoclique;
mod bandeja;
mod botoes;
mod clipvigia;
mod cofre;
mod colarlimpo;
mod desinstalador;
mod desinstalador_residuos;
mod dock;
mod energia;
mod energia_brilho;
mod compactados;
mod explorador;
mod explorador_acoes;
mod hardware;
mod inicializacao;
mod inventario;
mod limpeza;
mod macros;
mod mesa;
mod paleta;
mod ponte;
mod rede;
mod rolagem;
mod saude;
mod smart;
mod perifericos;
mod processos;
mod monitores;
mod projetos;
mod velocidade;
mod vscode;
mod wifi;
mod zonas;
mod zonas_areas;
mod teclado;
mod topo;

pub use admin::{rodar_auxiliar, ARG_AUXILIAR};
use tauri::{Manager, WindowEvent};
use tauri_plugin_global_shortcut::ShortcutState;

pub fn run() {
    tauri::Builder::default()
        // Primeiro plugin: abrir o exe de novo só traz a janela que já está aberta.
        // Com `--compactado` (menu de contexto do Windows, E020), também abre o arquivo no explorador.
        .plugin(tauri_plugin_single_instance::init(|app, args, _pasta| {
            bandeja::mostrar(app);
            compactados::pedido(app, &args);
        }))
        .plugin(tauri_plugin_autostart::init(tauri_plugin_autostart::MacosLauncher::LaunchAgent, Some(vec![bandeja::ARG_BANDEJA])))
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(|app, atalho, ev| {
                    if ev.state() == ShortcutState::Pressed {
                        if paleta::e_da_paleta(atalho) {
                            paleta::abrir(app);
                        } else if topo::e_do_topo(app, atalho) {
                            topo::alternar(app);
                        } else if autoclique::e_do_autoclique(atalho) {
                            autoclique::alternar(app);
                        } else if acoes::e_de_acao(atalho) {
                            acoes::rodar_atalho(app, atalho);
                        } else if colarlimpo::e_do_colar(atalho) {
                            colarlimpo::colar(app);
                        } else {
                            bandeja::alternar(app);
                        }
                    }
                })
                .build(),
        )
        .setup(|app| {
            ponte::validar_catalogo(&ponte::CATALOGO)?;
            bandeja::montar(app.handle())?;
            paleta::registrar(app.handle());
            topo::registrar(app.handle());
            acoes::registrar(app.handle());
            botoes::registrar(app.handle());
            clipvigia::registrar(app.handle());
            colarlimpo::registrar(app.handle());
            mesa::registrar(app.handle());
            dock::registrar(app.handle());
            // A janela nasce escondida (tauri.conf); só fica na bandeja quando o Windows abriu o NordTool sozinho.
            if !std::env::args().any(|a| a == bandeja::ARG_BANDEJA) {
                bandeja::mostrar(app.handle());
            }
            compactados::pedido(app.handle(), &std::env::args().collect::<Vec<_>>());
            // E031 parte 3: só quando o próprio Windows abriu o NordTool na entrada, abre depois os itens atrasados.
            #[cfg(windows)]
            if std::env::args().any(|a| a == bandeja::ARG_BANDEJA) {
                inicializacao::rodar_atrasados(app.handle());
            }
            Ok(())
        })
        .on_window_event(|janela, ev| {
            if janela.label() == mesa::JANELA {
                match ev {
                    WindowEvent::Moved(pos) => mesa::moveu(janela.app_handle(), pos.x, pos.y),
                    WindowEvent::CloseRequested { api, .. } => {
                        api.prevent_close();
                        mesa::fechou(janela.app_handle());
                    }
                    _ => {}
                }
            } else if dock::de_quem(janela.label()).is_some() {
                match ev {
                    WindowEvent::Moved(pos) => dock::moveu(janela.app_handle(), janela.label(), pos.x, pos.y),
                    WindowEvent::CloseRequested { api, .. } => {
                        api.prevent_close();
                        dock::fechou(janela.app_handle(), janela.label());
                    }
                    _ => {}
                }
            } else if let WindowEvent::CloseRequested { api, .. } = ev {
                api.prevent_close();
                let _ = janela.hide();
            }
        })
        .invoke_handler(tauri::generate_handler![
            cofre::cofre_ler,
            cofre::cofre_gravar,
            cofre::cofre_apagar,
            bandeja::exe_preferencias,
            bandeja::exe_inicio,
            bandeja::exe_atalho,
            bandeja::ponte_permissoes,
            bandeja::ponte_definir,
            bandeja::ponte_registro,
            bandeja::ponte_motores,
            admin::admin_executar,
            bandeja::ponte_desfazer,
            bandeja::companheiro_mostrar,
            paleta::paleta_programas,
            paleta::paleta_abrir,
            arquivos::arquivos_buscar,
            arquivos::arquivos_abrir,
            explorador::explorador_raizes,
            explorador::explorador_listar,
            explorador::explorador_previa,
            explorador_acoes::explorador_copiar,
            explorador_acoes::explorador_mover,
            explorador_acoes::explorador_renomear,
            explorador_acoes::explorador_lixeira,
            compactados::compactados_listar,
            compactados::compactados_extrair,
            compactados::compactados_pendente,
            compactados::compactados_menu_ligado,
            compactados::compactados_menu,
            compactados::compactados_compactar,
            compactados::compactados_testar,
            analisador::analisador_raizes,
            analisador::analisador_analisar,
            analisador::analisador_parar,
            hardware::hardware_ler,
            inventario::inventario_ler,
            saude::saude_ler,
            wifi::wifi_ler,
            topo::topo_estado,
            topo::topo_soltar,
            rede::rede_diagnosticar,
            smart::smart_ler,
            perifericos::perifericos_ler,
            processos::processos_ler,
            monitores::monitores_ler,
            monitores::troca::monitores_trocar,
            monitores::troca::monitores_confirmar,
            monitores::troca::monitores_voltar,
            monitores::perfis::monitores_perfis,
            monitores::perfis::monitores_perfil_salvar,
            monitores::perfis::monitores_perfil_aplicar,
            vscode::vscode_instalado,
            vscode::vscode_abrir,
            clipvigia::clipvigia_ler,
            clipvigia::clipvigia_salvar,
            clipvigia::clipvigia_pausar,
            clipvigia::clipvigia_pendentes,
            colarlimpo::colarlimpo_ler,
            colarlimpo::colarlimpo_salvar,
            mesa::mesa_ler,
            mesa::mesa_mostrar,
            dock::dock_ler,
            dock::dock_mostrar,
            rolagem::rolagem_rolar,
            rolagem::rolagem_registrar,
            projetos::projetos_listar,
            velocidade::velocidade_testar,
            limpeza::limpeza_listar,
            limpeza::limpeza_limpar,
            desinstalador::desinstalador_listar,
            desinstalador::desinstalador_abrir,
            desinstalador_residuos::desinstalador_residuos,
            desinstalador_residuos::desinstalador_limpar,
            inicializacao::inicializacao_listar,
            inicializacao::inicializacao_definir,
            inicializacao::inicializacao_atrasar,
            inicializacao::inicializacao_definir_todos,
            ajustes::ajustes_listar,
            ajustes::ajustes_aplicar,
            ajustes::ajustes_desfazer,
            ajustes::maquina::ajustes_avancados_listar,
            ajustes::maquina::ajustes_avancados,
            zonas::zonas_janelas,
            zonas::zonas_monitores,
            zonas::zonas_aplicar,
            zonas_areas::zonas_areas_listar,
            zonas_areas::zonas_areas_salvar,
            zonas_areas::zonas_areas_abrir,
            energia::energia_ler,
            energia::energia_plano,
            energia::energia_nao_dormir,
            energia_brilho::energia_brilho_ler,
            energia_brilho::energia_brilho_definir,
            autoclique::autoclique_estado,
            autoclique::autoclique_configurar,
            autoclique::autoclique_rodar,
            autoclique::autoclique_atalho,
            autoclique::autoclique_pontos,
            autoclique::autoclique_posicao,
            autoclique::autoclique_tecla,
            acoes::acoes_listar,
            acoes::acoes_salvar,
            acoes::acoes_testar,
            macros::macros_listar,
            macros::macros_estado,
            macros::macros_gravar,
            macros::macros_parar_gravacao,
            macros::macros_salvar,
            macros::macros_repetir,
            macros::macros_parar,
            teclado::teclado_ler,
            teclado::teclado_aplicar,
            teclado::teclado_desfazer,
            botoes::botoes_ler,
            botoes::botoes_salvar
        ])
        .run(tauri::generate_context!())
        .expect("não deu para abrir o NordTool");
}
