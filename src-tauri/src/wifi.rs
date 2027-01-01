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

#[cfg(windows)]
mod sistema {
    use super::Rede;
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

    pub fn ler(varrer: bool) -> Result<Vec<Rede>, String> {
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
        let mut redes = Vec::new();
        for guid in &guids {
            if varrer {
                // SAFETY: pede uma nova busca; o resultado chega em alguns segundos na lista do Windows.
                unsafe { WlanScan(sessao.0, guid, null(), null(), null()) };
                std::thread::sleep(std::time::Duration::from_secs(4));
            }
            // Segurança e rede conectada vêm da lista de redes disponíveis, por nome.
            let mut disp: *mut WLAN_AVAILABLE_NETWORK_LIST = null_mut();
            let mut extras = Vec::new();
            // SAFETY: lista alocada pela API e liberada logo depois de copiada.
            if unsafe { WlanGetAvailableNetworkList(sessao.0, guid, 0, null(), &mut disp) } == 0 {
                unsafe {
                    let base = addr_of!((*disp).Network).cast::<WLAN_AVAILABLE_NETWORK>();
                    for i in 0..(*disp).dwNumberOfItems as usize {
                        let n = base.add(i);
                        let ssid = addr_of!((*n).dot11Ssid).read();
                        let nome = ssid.ucSSID[..(ssid.uSSIDLength as usize).min(32)].to_vec();
                        let protegida = addr_of!((*n).bSecurityEnabled).read() != 0;
                        let algoritmo = addr_of!((*n).dot11DefaultAuthAlgorithm).read();
                        let conectada = addr_of!((*n).dwFlags).read() & WLAN_AVAILABLE_NETWORK_CONNECTED != 0;
                        extras.push((nome, super::seguranca(protegida, algoritmo), conectada));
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
            // SAFETY: cada campo é lido pelo ponteiro, sem criar referência à entrada inteira.
            unsafe {
                let base = addr_of!((*bss).wlanBssEntries).cast::<WLAN_BSS_ENTRY>();
                for i in 0..(*bss).dwNumberOfItems as usize {
                    let e = base.add(i);
                    let ssid = addr_of!((*e).dot11Ssid).read();
                    let bytes = ssid.ucSSID[..(ssid.uSSIDLength as usize).min(32)].to_vec();
                    let Some((faixa, canal)) = super::canal(addr_of!((*e).ulChCenterFrequency).read()) else { continue };
                    let mac = addr_of!((*e).dot11Bssid).read();
                    let (seg, conectada) = extras.iter().find(|x| x.0 == bytes).map_or(("?", false), |x| (x.1, x.2));
                    redes.push(Rede {
                        nome: String::from_utf8_lossy(&bytes).into_owned(),
                        bssid: mac.iter().map(|b| format!("{b:02X}")).collect::<Vec<_>>().join(":"),
                        dbm: addr_of!((*e).lRssi).read(),
                        sinal: addr_of!((*e).uLinkQuality).read().min(100),
                        canal,
                        faixa: faixa.into(),
                        seguranca: seg.into(),
                        conectada,
                    });
                }
                WlanFreeMemory(bss.cast());
            }
        }
        redes.sort_by(|a, b| b.conectada.cmp(&a.conectada).then(b.sinal.cmp(&a.sinal)));
        Ok(redes)
    }
}

/// Lista as redes Wi-Fi ao redor (permissão `sistema.ler`). Com `varrer`, pede uma busca nova antes (leva uns segundos).
#[tauri::command]
pub async fn wifi_ler(app: AppHandle, varrer: bool) -> Result<Vec<Rede>, String> {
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

    #[test]
    fn wifi_so_tem_a_permissao_de_ler_o_sistema() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo wifi no ponte.json");
        assert_eq!((m.etapa.as_str(), m.permissoes.clone()), ("E091", vec!["sistema.ler".to_string()]));
    }
}
