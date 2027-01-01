//! Analisador de Wi-Fi (SPEC-40 E091): as redes ao redor pela API nativa do Windows (WLAN), sem programa de fora.
//! Só lê (permissão `sistema.ler`): não conecta, não muda nada e não guarda senha. A recomendação de canal fica na tela
//! (utils/wifi.ts), para a regra ficar num lugar só e testada.

use serde::Serialize;
use tauri::{AppHandle, Manager};

use crate::ponte;

pub const MODULO: &str = "wifi";

/// Um ponto de acesso visto pelo computador.
#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Rede {
    pub nome: String,
    /// Identificador do ponto de acesso, para separar dois roteadores com o mesmo nome.
    pub bssid: String,
    pub dbm: i32,
    /// Qualidade do sinal de 0 a 100, como o Windows informa.
    pub sinal: u32,
    pub canal: u32,
    /// "2,4 GHz", "5 GHz" ou "6 GHz".
    pub faixa: String,
    pub seguranca: String,
    pub conectada: bool,
}

/// Faixa e canal a partir da frequência central em kHz, como o Windows informa.
pub fn canal(khz: u32) -> Option<(&'static str, u32)> {
    let mhz = khz / 1000;
    match mhz {
        2484 => Some(("2,4 GHz", 14)),
        2412..=2472 => Some(("2,4 GHz", (mhz - 2407) / 5)),
        5955..=7115 => Some(("6 GHz", (mhz - 5950) / 5)),
        5150..=5895 => Some(("5 GHz", (mhz - 5000) / 5)),
        _ => None,
    }
}

/// O nome da segurança, em palavras simples.
pub fn seguranca(protegida: bool, algoritmo: i32) -> &'static str {
    match (protegida, algoritmo) {
        (false, _) => "Aberta",
        (_, 8..=9) | (_, 11) => "WPA3",
        (_, 6..=7) => "WPA2",
        (_, 3..=4) => "WPA",
        (_, 10) => "OWE",
        _ => "Protegida",
    }
}

/// O que a busca devolve: as redes e, quando o Windows não deixou varrer de novo, o aviso de que a lista é a última.
#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Leitura {
    pub redes: Vec<Rede>,
    pub aviso: Option<String>,
}

/// Um ponto de acesso como a lista BSS do Windows informa, antes de virar `Rede`.
pub struct Ponto {
    pub ssid: Vec<u8>,
    pub bssid: [u8; 6],
    pub dbm: i32,
    pub sinal: u32,
    pub khz: u32,
    /// Bit de privacidade do próprio ponto (capacidade 0x0010): desligado, a rede é aberta nesse ponto.
    pub privacidade: bool,
}

/// A segurança de um ponto. Certa só em dois casos: aberta (o ponto não anuncia privacidade) ou a do ponto em que o
/// computador está conectado (`confirmada`, dos atributos da conexão). Nos outros, a do nome é só estimativa: a
/// lista do Windows agrega por nome e não prova que cada roteador com esse nome usa a mesma.
pub fn seguranca_do_ponto(privacidade: bool, do_nome: &[&'static str], confirmada: Option<&'static str>) -> String {
    let mut tipos: Vec<&'static str> = do_nome.iter().copied().filter(|s| *s != "Aberta").collect();
    tipos.sort_unstable();
    tipos.dedup();
    match (privacidade, confirmada, tipos.as_slice()) {
        (false, ..) => "Aberta".into(),
        (_, Some(c), _) => c.into(),
        (_, _, [um]) => format!("{um} (estimada pelo nome)"),
        _ => "Protegida, não confirmada".into(),
    }
}

/// Junta a lista BSS com a segurança por nome e marca como conectado só o ponto cujo BSSID é o da conexão atual.
pub fn juntar(pontos: &[Ponto], por_nome: &[(Vec<u8>, &'static str)], conectado: Option<([u8; 6], &'static str)>) -> Vec<Rede> {
    pontos.iter().filter_map(|p| {
        let (faixa, canal) = canal(p.khz)?;
        let do_nome: Vec<&'static str> = por_nome.iter().filter(|x| x.0 == p.ssid).map(|x| x.1).collect();
        let minha = conectado.filter(|c| c.0 == p.bssid);
        Some(Rede {
            nome: String::from_utf8_lossy(&p.ssid).into_owned(),
            bssid: p.bssid.iter().map(|b| format!("{b:02X}")).collect::<Vec<_>>().join(":"),
            dbm: p.dbm, sinal: p.sinal.min(100), canal,
            faixa: faixa.into(),
            seguranca: seguranca_do_ponto(p.privacidade, &do_nome, minha.map(|c| c.1)),
            conectada: minha.is_some(),
        })
    }).collect()
}

#[cfg(windows)]
mod sistema {
    use super::{Leitura, Ponto};
    use std::ptr::{addr_of, null, null_mut};
    use windows_sys::Win32::{Foundation::HANDLE, NetworkManagement::WiFi::*};

    /// Fecha o handle da WLAN e libera as listas, aconteça o que acontecer.
    struct Sessao(HANDLE);
    impl Drop for Sessao {
        fn drop(&mut self) {
            // SAFETY: handle aberto por WlanOpenHandle e fechado uma vez só.
            unsafe { WlanCloseHandle(self.0, null()) };
        }
    }

    fn erro(codigo: u32) -> String {
        match codigo {
            5 => "O Windows não deixou ver as redes. Confira se o NordTool pode usar a localização em Configurações → Privacidade → Localização.".into(),
            1062 | 2 => "O serviço de Wi-Fi do Windows está desligado ou não há placa de Wi-Fi.".into(),
            c => format!("O Windows não deixou ler o Wi-Fi (código {c})."),
        }
    }

    fn ssid(s: DOT11_SSID) -> Vec<u8> { s.ucSSID[..(s.uSSIDLength as usize).min(32)].to_vec() }

    /// O BSSID em que a interface está conectada agora e a segurança dessa conexão, ou nada quando não está.
    fn conectado(h: HANDLE, guid: &windows_sys::core::GUID) -> Option<([u8; 6], &'static str)> {
        let (mut tam, mut dados, mut tipo) = (0u32, null_mut(), 0);
        // SAFETY: a API aloca os atributos da conexão; liberados com WlanFreeMemory logo depois de lidos.
        unsafe {
            if WlanQueryInterface(h, guid, wlan_intf_opcode_current_connection, null(), &mut tam, &mut dados, &mut tipo) != 0 {
                return None;
            }
            // Resposta menor que a estrutura (ou sem ponteiro) não é lida.
            if dados.is_null() || (tam as usize) < std::mem::size_of::<WLAN_CONNECTION_ATTRIBUTES>() {
                if !dados.is_null() { WlanFreeMemory(dados) }
                return None;
            }
            let c = dados.cast::<WLAN_CONNECTION_ATTRIBUTES>();
            let ligada = addr_of!((*c).isState).read() == wlan_interface_state_connected;
            let mac = addr_of!((*c).wlanAssociationAttributes.dot11Bssid).read();
            let seg = addr_of!((*c).wlanSecurityAttributes).read();
            WlanFreeMemory(dados);
            ligada.then_some((mac, super::seguranca(seg.bSecurityEnabled != 0, seg.dot11AuthAlgorithm)))
        }
    }

    pub fn ler(varrer: bool) -> Result<Leitura, String> {
        let (mut versao, mut h) = (0u32, null_mut());
        // SAFETY: saídas simples; versão 2 da API (Windows Vista em diante).
        let r = unsafe { WlanOpenHandle(2, null(), &mut versao, &mut h) };
        if r != 0 {
            return Err(erro(r));
        }
        let sessao = Sessao(h);
        let mut lista: *mut WLAN_INTERFACE_INFO_LIST = null_mut();
        // SAFETY: a lista é alocada pela API e liberada com WlanFreeMemory abaixo.
        let r = unsafe { WlanEnumInterfaces(sessao.0, null(), &mut lista) };
        if r != 0 {
            return Err(erro(r));
        }
        // SAFETY: a API devolveu uma lista válida com dwNumberOfItems entradas contíguas.
        let guids: Vec<_> = unsafe {
            let n = (*lista).dwNumberOfItems as usize;
            let base = addr_of!((*lista).InterfaceInfo).cast::<WLAN_INTERFACE_INFO>();
            let v = (0..n).map(|i| (*base.add(i)).InterfaceGuid).collect();
            WlanFreeMemory(lista.cast());
            v
        };
        if guids.is_empty() {
            return Err(erro(2));
        }
        let (mut redes, mut aviso) = (Vec::new(), None);
        for guid in &guids {
            if varrer {
                // SAFETY: pede uma nova busca; o resultado chega em alguns segundos na lista do Windows.
                let r = unsafe { WlanScan(sessao.0, guid, null(), null(), null()) };
                match r {
                    0 => std::thread::sleep(std::time::Duration::from_secs(4)),
                    _ => aviso = Some(format!("O Windows não deixou buscar de novo agora ({}); a lista é a última que ele tinha.", erro(r).trim_end_matches('.'))),
                }
            }
            // A segurança por nome vem da lista de redes disponíveis.
            let mut disp: *mut WLAN_AVAILABLE_NETWORK_LIST = null_mut();
            let mut por_nome = Vec::new();
            // SAFETY: lista alocada pela API e liberada logo depois de copiada.
            if unsafe { WlanGetAvailableNetworkList(sessao.0, guid, 0, null(), &mut disp) } == 0 {
                unsafe {
                    let base = addr_of!((*disp).Network).cast::<WLAN_AVAILABLE_NETWORK>();
                    for i in 0..(*disp).dwNumberOfItems as usize {
                        let n = base.add(i);
                        let protegida = addr_of!((*n).bSecurityEnabled).read() != 0;
                        let algoritmo = addr_of!((*n).dot11DefaultAuthAlgorithm).read();
                        por_nome.push((ssid(addr_of!((*n).dot11Ssid).read()), super::seguranca(protegida, algoritmo)));
                    }
                    WlanFreeMemory(disp.cast());
                }
            }
            let mut bss: *mut WLAN_BSS_LIST = null_mut();
            // SAFETY: lista alocada pela API e liberada logo depois de copiada.
            let r = unsafe { WlanGetNetworkBssList(sessao.0, guid, null(), dot11_BSS_type_any, 0, null(), &mut bss) };
            if r != 0 {
                return Err(erro(r));
            }
            let mut pontos = Vec::new();
            // SAFETY: cada campo é lido pelo ponteiro, sem criar referência à entrada inteira.
            unsafe {
                let base = addr_of!((*bss).wlanBssEntries).cast::<WLAN_BSS_ENTRY>();
                for i in 0..(*bss).dwNumberOfItems as usize {
                    let e = base.add(i);
                    pontos.push(Ponto {
                        ssid: ssid(addr_of!((*e).dot11Ssid).read()),
                        bssid: addr_of!((*e).dot11Bssid).read(),
                        dbm: addr_of!((*e).lRssi).read(),
                        sinal: addr_of!((*e).uLinkQuality).read(),
                        khz: addr_of!((*e).ulChCenterFrequency).read(),
                        privacidade: addr_of!((*e).usCapabilityInformation).read() & 0x0010 != 0,
                    });
                }
                WlanFreeMemory(bss.cast());
            }
            redes.extend(super::juntar(&pontos, &por_nome, conectado(sessao.0, guid)));
        }
        redes.sort_by(|a, b| b.conectada.cmp(&a.conectada).then(b.sinal.cmp(&a.sinal)));
        Ok(Leitura { redes, aviso })
    }
}

/// Lista as redes Wi-Fi ao redor (permissão `sistema.ler`). Com `varrer`, pede uma busca nova antes (leva uns segundos).
#[tauri::command]
pub async fn wifi_ler(app: AppHandle, varrer: bool) -> Result<Leitura, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "sistema.ler")?;
    #[cfg(windows)]
    let lido = tauri::async_runtime::spawn_blocking(move || sistema::ler(varrer)).await.map_err(|e| e.to_string())?;
    #[cfg(not(windows))]
    let lido = { let _ = varrer; Err("o analisador de Wi-Fi só funciona no Windows".into()) };
    lido
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn faixa_e_canal_pela_frequencia() {
        assert_eq!(canal(2_412_000), Some(("2,4 GHz", 1)));
        assert_eq!(canal(2_437_000), Some(("2,4 GHz", 6)));
        assert_eq!(canal(2_484_000), Some(("2,4 GHz", 14)));
        assert_eq!(canal(5_180_000), Some(("5 GHz", 36)));
        assert_eq!(canal(5_745_000), Some(("5 GHz", 149)));
        assert_eq!(canal(5_975_000), Some(("6 GHz", 5)));
        assert_eq!(canal(900_000), None);
    }

    #[test]
    fn seguranca_em_palavras_simples() {
        assert_eq!(seguranca(false, 7), "Aberta");
        assert_eq!(seguranca(true, 7), "WPA2");
        assert_eq!(seguranca(true, 9), "WPA3");
        assert_eq!(seguranca(true, 2), "Protegida");
    }

    fn ponto(ssid: &str, fim: u8, khz: u32, privacidade: bool) -> Ponto {
        Ponto { ssid: ssid.into(), bssid: [0, 1, 2, 3, 4, fim], dbm: -50, sinal: 80, khz, privacidade }
    }

    #[test]
    fn dois_pontos_com_o_mesmo_nome_so_um_conectado() {
        let pontos = [ponto("Casa", 1, 2_412_000, true), ponto("Casa", 2, 5_180_000, true)];
        let redes = juntar(&pontos, &[(b"Casa".to_vec(), "WPA2")], Some(([0, 1, 2, 3, 4, 2], "WPA3")));
        assert_eq!(redes.iter().map(|r| (r.canal, r.conectada)).collect::<Vec<_>>(), vec![(1, false), (36, true)]);
        // Só o ponto conectado tem a segurança certa; o outro, com o mesmo nome, fica estimado.
        assert_eq!(redes.iter().map(|r| r.seguranca.as_str()).collect::<Vec<_>>(), vec!["WPA2 (estimada pelo nome)", "WPA3"]);
        assert!(juntar(&pontos, &[], None).iter().all(|r| !r.conectada && r.seguranca == "Protegida, não confirmada"));
    }

    #[test]
    fn seguranca_por_ponto_ou_nao_confirmada() {
        assert_eq!(seguranca_do_ponto(false, &["WPA2"], Some("WPA2")), "Aberta");
        assert_eq!(seguranca_do_ponto(true, &["WPA2", "WPA3"], None), "Protegida, não confirmada");
        assert_eq!(seguranca_do_ponto(true, &["Aberta"], None), "Protegida, não confirmada");
        assert_eq!(seguranca_do_ponto(true, &["WPA3", "WPA3"], None), "WPA3 (estimada pelo nome)");
        assert_eq!(seguranca_do_ponto(true, &["WPA2", "WPA3"], Some("WPA3")), "WPA3");
    }

    #[test]
    fn wifi_so_tem_a_permissao_de_ler_o_sistema() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo wifi no ponte.json");
        assert_eq!((m.etapa.as_str(), m.permissoes.clone()), ("E091", vec!["sistema.ler".to_string()]));
    }
}
