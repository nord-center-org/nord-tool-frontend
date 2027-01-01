//! Saúde SMART dos discos (SPEC-40 E053, parte 1). Sem administrador: o exe abre cada disco físico sem pedir leitura
//! nem escrita e pergunta ao próprio Windows o modelo, a ligação, o aviso de falha e, quando o Windows entrega, a
//! tabela SMART (SATA) ou o registro de saúde (NVMe). Só lê (`sistema.ler`); o número de série não é lido. O que
//! vira alerta a tela decide (utils/smart.ts), para a regra ficar num lugar só e testada.

use serde::Serialize;
use tauri::{AppHandle, Manager};

use crate::ponte;

pub const MODULO: &str = "smart";
/// Tipo de barramento que o Windows dá para NVMe (STORAGE_BUS_TYPE).
const NVME: u32 = 17;

/// Um disco físico. `None` é "o Windows não contou", nunca "está bom".
#[derive(Serialize, Clone, Debug, PartialEq, Default)]
pub struct Disco {
    pub numero: u32,
    pub modelo: String,
    pub ligacao: String,
    pub falha_prevista: Option<bool>,
    pub temperatura: Option<i32>,
    pub horas: Option<u64>,
    pub remanejados: Option<u64>,
    pub pendentes: Option<u64>,
    pub sem_correcao: Option<u64>,
    pub desgaste: Option<u8>,
    pub reserva: Option<u8>,
    pub reserva_minima: Option<u8>,
    pub alerta_nvme: Option<u8>,
    pub erros_midia: Option<u64>,
}

pub fn ligacao(barramento: u32) -> &'static str {
    match barramento {
        1 => "SCSI", 3 => "ATA", 7 => "USB", 8 => "RAID", 10 => "SAS", 11 => "SATA", 12 => "cartão SD",
        14 | 15 => "virtual", 16 => "Espaços de Armazenamento", NVME => "NVMe", _ => "outra",
    }
}

fn u32_em(b: &[u8], o: usize) -> Option<u32> { Some(u32::from_le_bytes(b.get(o..o + 4)?.try_into().ok()?)) }

/// Número sem sinal de até 16 bytes, como o NVMe grava os contadores; passa de u64 fica no máximo.
fn numero(b: &[u8]) -> u64 {
    b.iter().rev().fold(0u128, |n, &x| n.saturating_mul(256).saturating_add(x as u128)).min(u64::MAX as u128) as u64
}

/// Texto terminado em zero a partir de `o` (0 é "não tem").
fn texto_em(b: &[u8], o: usize) -> String {
    if o == 0 { return String::new() }
    let t = b.get(o..).unwrap_or_default();
    let fim = t.iter().position(|&c| c == 0).unwrap_or(t.len());
    String::from_utf8_lossy(&t[..fim]).trim().to_string()
}

/// STORAGE_DEVICE_DESCRIPTOR: fabricante + produto e o barramento. O serial (offset 24) fica de fora de propósito.
pub fn descritor(b: &[u8]) -> (String, u32) {
    let (fab, prod) = (texto_em(b, u32_em(b, 12).unwrap_or(0) as usize), texto_em(b, u32_em(b, 16).unwrap_or(0) as usize));
    let modelo = [fab, prod].into_iter().filter(|s| !s.is_empty()).collect::<Vec<_>>().join(" ");
    (modelo, u32_em(b, 28).unwrap_or(0))
}

/// Tabela SMART do ATA (30 atributos de 12 bytes a partir do byte 2): id, marcas, atual, pior e 6 bytes crus.
pub fn ata(d: &mut Disco, v: &[u8]) {
    for a in v.get(2..362).unwrap_or_default().chunks_exact(12) {
        let cru = numero(&a[5..11]);
        match a[0] {
            5 => d.remanejados = Some(cru),
            9 => d.horas = Some(cru & 0xFFFF_FFFF),
            194 => d.temperatura = Some(a[5] as i32),
            190 if d.temperatura.is_none() => d.temperatura = Some(a[5] as i32),
            197 => d.pendentes = Some(cru),
            198 => d.sem_correcao = Some(cru),
            _ => {}
        }
    }
}

/// Registro de saúde do NVMe (página 02h, 512 bytes): alerta, temperatura em kelvin, reserva, desgaste e contadores.
pub fn nvme(d: &mut Disco, v: &[u8]) {
    if v.len() < 176 { return }
    let kelvin = u16::from_le_bytes([v[1], v[2]]) as i32;
    d.alerta_nvme = Some(v[0]);
    d.temperatura = (kelvin > 0).then_some(kelvin - 273);
    (d.reserva, d.reserva_minima, d.desgaste) = (Some(v[3]), Some(v[4]), Some(v[5]));
    d.horas = Some(numero(&v[128..144]));
    d.erros_midia = Some(numero(&v[160..176]));
}

/// STORAGE_PROTOCOL_DATA_DESCRIPTOR: os dados começam em 8 + ProtocolDataOffset e têm ProtocolDataLength bytes.
pub fn dados_do_protocolo(b: &[u8]) -> Option<&[u8]> {
    let (ini, tam) = (8 + u32_em(b, 24)? as usize, u32_em(b, 28)? as usize);
    b.get(ini..ini.checked_add(tam)?)
}

#[cfg(windows)]
mod sistema {
    use super::{ata, dados_do_protocolo, descritor, ligacao, nvme, Disco, NVME};
    use windows_sys::Win32::Foundation::{CloseHandle, HANDLE, INVALID_HANDLE_VALUE};
    use windows_sys::Win32::Storage::FileSystem::{CreateFileW, FILE_SHARE_READ, FILE_SHARE_WRITE, OPEN_EXISTING};
    use windows_sys::Win32::System::IO::DeviceIoControl;

    const CONSULTAR: u32 = 0x002D_1400; // IOCTL_STORAGE_QUERY_PROPERTY
    const PREVER_FALHA: u32 = 0x002D_1100; // IOCTL_STORAGE_PREDICT_FAILURE

    struct Alca(HANDLE);
    impl Drop for Alca { fn drop(&mut self) { unsafe { CloseHandle(self.0) }; } }

    /// Acesso 0: só consulta, sem poder ler nem gravar o disco (e sem pedir administrador).
    fn abrir(n: u32) -> Option<Alca> {
        let nome: Vec<u16> = format!(r"\\.\PhysicalDrive{n}").encode_utf16().chain([0]).collect();
        let h = unsafe { CreateFileW(nome.as_ptr(), 0, FILE_SHARE_READ | FILE_SHARE_WRITE, std::ptr::null(), OPEN_EXISTING, 0, std::ptr::null_mut()) };
        (h != INVALID_HANDLE_VALUE).then_some(Alca(h))
    }

    /// Entrada e saída no mesmo buffer, como pede a consulta NVMe; devolve quantos bytes voltaram.
    fn pedir(h: &Alca, codigo: u32, buf: &mut [u8], entrada: usize) -> Option<usize> {
        let mut lidos = 0u32;
        let p = buf.as_mut_ptr().cast();
        let ok = unsafe { DeviceIoControl(h.0, codigo, p, entrada as u32, p, buf.len() as u32, &mut lidos, std::ptr::null_mut()) };
        (ok != 0).then_some((lidos as usize).min(buf.len()))
    }

    fn saude_nvme(h: &Alca, d: &mut Disco) {
        let mut b = vec![0u8; 8 + 40 + 512];
        // StorageDeviceProtocolSpecificProperty (50), consulta padrão; NVMe, página de log 02h, dados logo após os 40 bytes.
        for (i, v) in [50u32, 0, 3, 2, 2, 0, 40, 512].into_iter().enumerate() { b[i * 4..i * 4 + 4].copy_from_slice(&v.to_le_bytes()) }
        let tam = b.len();
        if let Some(l) = pedir(h, CONSULTAR, &mut b, tam) { if let Some(v) = dados_do_protocolo(&b[..l]) { nvme(d, v) } }
    }

    pub fn discos() -> Vec<Disco> {
        let mut lista = Vec::new();
        for n in 0..16 {
            let Some(h) = abrir(n) else { continue };
            let mut d = Disco { numero: n, ..Default::default() };
            let mut b = vec![0u8; 1024];
            let barramento = pedir(&h, CONSULTAR, &mut b, 12).map(|l| descritor(&b[..l])).map_or(0, |(m, bus)| { d.modelo = m; bus });
            d.ligacao = ligacao(barramento).into();
            let mut p = vec![0u8; 4 + 512];
            if let Some(l) = pedir(&h, PREVER_FALHA, &mut p, 0).filter(|&l| l >= 4) {
                d.falha_prevista = Some(p[..4] != [0; 4]);
                if barramento != NVME { ata(&mut d, &p[4..l]) }
            }
            if barramento == NVME { saude_nvme(&h, &mut d) }
            lista.push(d);
        }
        lista
    }
}

/// Lê a saúde dos discos (permissão `sistema.ler`). Só consulta: nada é lido nem gravado nos discos.
#[tauri::command]
pub async fn smart_ler(app: AppHandle) -> Result<Vec<Disco>, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "sistema.ler")?;
    #[cfg(windows)]
    let lido = tauri::async_runtime::spawn_blocking(sistema::discos).await.map_err(|e| e.to_string());
    #[cfg(not(windows))]
    let lido = Err("a saúde dos discos só funciona no Windows".into());
    lido
}

#[cfg(test)]
mod testes {
    use super::*;

    fn atributo(v: &mut [u8], i: usize, id: u8, cru: u64) {
        let o = 2 + i * 12;
        v[o] = id;
        v[o + 5..o + 11].copy_from_slice(&cru.to_le_bytes()[..6]);
    }

    #[test]
    fn descritor_junta_fabricante_e_produto_sem_o_serial() {
        let mut b = vec![0u8; 128];
        b[12..16].copy_from_slice(&64u32.to_le_bytes());
        b[16..20].copy_from_slice(&80u32.to_le_bytes());
        b[24..28].copy_from_slice(&100u32.to_le_bytes());
        b[28..32].copy_from_slice(&11u32.to_le_bytes());
        b[64..71].copy_from_slice(b"ACME   ");
        b[80..90].copy_from_slice(b"Disco 1TB ");
        b[100..106].copy_from_slice(b"SERIAL");
        assert_eq!(descritor(&b), ("ACME Disco 1TB".to_string(), 11));
        assert_eq!(ligacao(11), "SATA");
        assert_eq!(descritor(&[]), (String::new(), 0), "resposta curta não quebra");
    }

    #[test]
    fn tabela_ata_traz_setores_temperatura_e_horas() {
        let mut v = vec![0u8; 512];
        atributo(&mut v, 0, 5, 8);
        atributo(&mut v, 1, 9, 0x0001_0000_1234);
        atributo(&mut v, 2, 190, 41);
        atributo(&mut v, 3, 194, 38);
        atributo(&mut v, 4, 197, 0);
        atributo(&mut v, 5, 198, 2);
        let mut d = Disco::default();
        ata(&mut d, &v);
        assert_eq!((d.remanejados, d.horas, d.temperatura, d.pendentes, d.sem_correcao), (Some(8), Some(0x1234), Some(38), Some(0), Some(2)));
        let mut vazio = Disco::default();
        ata(&mut vazio, &[0; 10]);
        assert_eq!(vazio, Disco::default(), "sem tabela, nada é afirmado");
    }

    #[test]
    fn registro_nvme_e_o_descritor_do_protocolo() {
        let mut log = vec![0u8; 512];
        (log[0], log[1], log[2], log[3], log[4], log[5]) = (0, 0x3A, 0x01, 100, 10, 7); // 314 K = 41 °C
        log[128..130].copy_from_slice(&1500u16.to_le_bytes());
        log[160] = 3;
        let mut b = vec![0u8; 48];
        b[24..28].copy_from_slice(&40u32.to_le_bytes());
        b[28..32].copy_from_slice(&512u32.to_le_bytes());
        b.extend_from_slice(&log);
        let mut d = Disco::default();
        nvme(&mut d, dados_do_protocolo(&b).expect("dados"));
        assert_eq!((d.alerta_nvme, d.temperatura, d.reserva, d.reserva_minima, d.desgaste), (Some(0), Some(41), Some(100), Some(10), Some(7)));
        assert_eq!((d.horas, d.erros_midia), (Some(1500), Some(3)));
        assert_eq!(dados_do_protocolo(&b[..100]), None, "tamanho que não cabe é recusado");
        assert_eq!(numero(&[0xFF; 16]), u64::MAX);
    }

    #[test]
    fn smart_so_tem_a_permissao_de_ler_o_sistema() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo smart no ponte.json");
        assert_eq!((m.etapa.as_str(), m.permissoes.clone()), ("E053", vec!["sistema.ler".to_string()]));
    }
}
