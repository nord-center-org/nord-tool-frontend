//! Painel de periféricos (SPEC-40 E066). O exe pergunta ao Windows quais mouses, teclados e saídas e
//! entradas de áudio estão ligados, o nome e o fabricante de cada um, por onde estão ligados (USB, Bluetooth ou
//! por dentro) e se o Windows marcou algum problema. Só lê (`sistema.ler`): nada é trocado, instalado nem desligado.
//! O que vira aviso a tela decide (utils/perifericos.ts).

use serde::Serialize;
use tauri::{AppHandle, Manager};

use crate::ponte;

pub const MODULO: &str = "perifericos";

/// Um periférico como o Windows conta. `problema` é o código do Gerenciador de Dispositivos (0 = funcionando).
#[derive(Serialize, Clone, Debug, PartialEq, Default)]
pub struct Periferico {
    pub tipo: String,
    pub nome: String,
    pub fabricante: String,
    pub ligacao: String,
    pub problema: Option<u32>,
}

/// Por onde está ligado, pelo identificador do aparelho pai ("USB\VID_…", "BTHENUM\…", "BTHLE…", "ACPI\…").
pub fn ligacao(id_pai: &str) -> &'static str {
    let id = id_pai.to_ascii_uppercase();
    if id.starts_with("USB\\") || id.starts_with("USB4") { "USB" }
    else if id.starts_with("BTH") || id.contains("BLUETOOTH") { "Bluetooth" }
    else if id.starts_with("ACPI\\") || id.starts_with("PCI\\") || id.starts_with("ROOT\\") { "interno" }
    else { "outra" }
}

/// Texto de uma propriedade do Windows (UTF-16 terminado em zero).
pub fn texto_utf16(b: &[u16]) -> String {
    let fim = b.iter().position(|&c| c == 0).unwrap_or(b.len());
    String::from_utf16_lossy(&b[..fim]).trim().to_string()
}

/// O Windows às vezes devolve o fabricante entre parênteses ou como "(Dispositivos padrão do sistema)".
pub fn fabricante(bruto: &str) -> String {
    let t = bruto.trim();
    if t.starts_with('(') && t.ends_with(')') { String::new() } else { t.to_string() }
}

#[cfg(windows)]
pub mod sistema {
    use windows_sys::core::GUID;
    use windows_sys::Win32::Devices::DeviceAndDriverInstallation::{
        CM_Get_DevNode_Status, CM_Get_Device_IDW, CM_Get_Parent, SetupDiDestroyDeviceInfoList, SetupDiEnumDeviceInfo,
        SetupDiGetClassDevsW, SetupDiGetDeviceRegistryPropertyW, CR_SUCCESS, DIGCF_PRESENT, GUID_DEVCLASS_KEYBOARD,
        GUID_DEVCLASS_MOUSE, HDEVINFO, SPDRP_DEVICEDESC, SPDRP_FRIENDLYNAME, SPDRP_MFG, SP_DEVINFO_DATA,
    };

    use super::{fabricante, ligacao, texto_utf16, Periferico};

    /// Classe AudioEndpoint: cada saída e entrada de som (fone, headset, caixa, microfone).
    const AUDIO: GUID = GUID { data1: 0xc166523c, data2: 0xfe0c, data3: 0x4a94, data4: [0xa5, 0x86, 0xf1, 0xa8, 0x0c, 0xfb, 0xbf, 0x3e] };

    unsafe fn propriedade(lista: HDEVINFO, dado: &SP_DEVINFO_DATA, qual: u32) -> String {
        let mut b = [0u16; 512];
        let mut tipo = 0u32;
        let ok = SetupDiGetDeviceRegistryPropertyW(lista, dado, qual, &mut tipo, b.as_mut_ptr().cast(), (b.len() * 2) as u32, core::ptr::null_mut());
        if ok == 0 { String::new() } else { texto_utf16(&b) }
    }

    unsafe fn id_do_pai(inst: u32) -> String {
        let mut pai = 0u32;
        if CM_Get_Parent(&mut pai, inst, 0) != CR_SUCCESS { return String::new() }
        let mut b = [0u16; 512];
        if CM_Get_Device_IDW(pai, b.as_mut_ptr(), b.len() as u32, 0) != CR_SUCCESS { return String::new() }
        texto_utf16(&b)
    }

    fn da_classe(classe: &GUID, tipo: &str, saida: &mut Vec<Periferico>) {
        unsafe {
            let lista = SetupDiGetClassDevsW(classe, core::ptr::null(), core::ptr::null_mut(), DIGCF_PRESENT);
            if lista == 0 || lista == -1 { return }
            let mut i = 0u32;
            loop {
                let mut dado: SP_DEVINFO_DATA = core::mem::zeroed();
                dado.cbSize = core::mem::size_of::<SP_DEVINFO_DATA>() as u32;
                if SetupDiEnumDeviceInfo(lista, i, &mut dado) == 0 || i > 256 { break }
                i += 1;
                let mut nome = propriedade(lista, &dado, SPDRP_FRIENDLYNAME);
                if nome.is_empty() { nome = propriedade(lista, &dado, SPDRP_DEVICEDESC) }
                let (mut status, mut problema) = (0u32, 0u32);
                let problema = (CM_Get_DevNode_Status(&mut status, &mut problema, dado.DevInst, 0) == CR_SUCCESS).then_some(problema);
                saida.push(Periferico {
                    tipo: tipo.into(), nome, fabricante: fabricante(&propriedade(lista, &dado, SPDRP_MFG)),
                    ligacao: ligacao(&id_do_pai(dado.DevInst)).into(), problema,
                });
            }
            SetupDiDestroyDeviceInfoList(lista);
        }
    }

    pub fn perifericos() -> Vec<Periferico> {
        let mut v = Vec::new();
        da_classe(&GUID_DEVCLASS_MOUSE, "mouse", &mut v);
        da_classe(&GUID_DEVCLASS_KEYBOARD, "teclado", &mut v);
        da_classe(&AUDIO, "audio", &mut v);
        v
    }
}

/// Lista mouses, teclados e áudio (permissão `sistema.ler`). Só consulta o Windows.
#[tauri::command]
pub async fn perifericos_ler(app: AppHandle) -> Result<Vec<Periferico>, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "sistema.ler")?;
    #[cfg(windows)]
    let lido = tauri::async_runtime::spawn_blocking(sistema::perifericos).await.map_err(|e| e.to_string());
    #[cfg(not(windows))]
    let lido = Err("o painel de periféricos só funciona no Windows".into());
    lido
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn ligacao_pelo_aparelho_pai() {
        assert_eq!(ligacao("USB\\VID_046D&PID_C52B\\5&2A"), "USB");
        assert_eq!(ligacao("BTHENUM\\{0000110b-0000}"), "Bluetooth");
        assert_eq!(ligacao("bthledevice\\{00001812}"), "Bluetooth");
        assert_eq!(ligacao("ACPI\\PNP0303\\4&1"), "interno");
        assert_eq!(ligacao("HID\\XYZ"), "outra");
        assert_eq!(ligacao(""), "outra");
    }

    #[test]
    fn texto_e_fabricante() {
        let b: Vec<u16> = "Mouse USB \0lixo".encode_utf16().collect();
        assert_eq!(texto_utf16(&b), "Mouse USB");
        assert_eq!(texto_utf16(&[]), "");
        assert_eq!(fabricante("(Dispositivos padrão do sistema)"), "");
        assert_eq!(fabricante(" Logitech "), "Logitech");
    }

    #[test]
    fn perifericos_so_tem_a_permissao_de_ler_o_sistema() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo perifericos no ponte.json");
        assert_eq!((m.etapa.as_str(), m.permissoes.clone()), ("E066", vec!["sistema.ler".to_string()]));
    }
}
