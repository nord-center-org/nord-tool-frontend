//! Painel de hardware (SPEC-40 E051): processador, memória, placa-mãe, BIOS e placas de vídeo, lidos do próprio
//! Windows (registro e duas chamadas do sistema), sem programa de fora e sem gravar nada (permissão `sistema.ler`).
//! Temperaturas, ventoinhas e voltagens ficam para a E052.

use serde::Serialize;
use tauri::{AppHandle, Manager};

use crate::ponte;

pub const MODULO: &str = "hardware";

#[derive(Serialize, Clone, Debug, PartialEq, Default)]
pub struct Processador { pub nome: String, pub fabricante: String, pub nucleos: u32, pub linhas: u32, pub mhz: u32 }

#[derive(Serialize, Clone, Debug, PartialEq, Default)]
pub struct Memoria { pub total: u64, pub livre: u64 }

#[derive(Serialize, Clone, Debug, PartialEq, Default)]
pub struct Placa { pub fabricante: String, pub modelo: String, pub computador: String, pub bios: String, pub bios_data: String }

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Video { pub nome: String, pub memoria: Option<u64>, pub driver: String }

#[derive(Serialize, Clone, Debug, PartialEq, Default)]
pub struct Hardware { pub processador: Processador, pub memoria: Memoria, pub placa: Placa, pub videos: Vec<Video> }

/// De onde vêm os dados: o registro do Windows (só leitura, em HKLM; `HKCU\` no começo da chave lê a parte da
/// conta da pessoa) e as contas de núcleos e de memória.
pub trait Fonte {
    fn texto(&self, chave: &str, nome: &str) -> Option<String>;
    fn numero(&self, chave: &str, nome: &str) -> Option<u64>;
    fn subchaves(&self, chave: &str) -> Vec<String>;
    /// Os nomes dos valores da chave (a saúde do PC, E034, lê assim os programas que abrem com o Windows).
    fn valores(&self, _chave: &str) -> Vec<String> { Vec::new() }
    /// Um valor binário curto (até 64 bytes).
    fn binario(&self, _chave: &str, _nome: &str) -> Option<Vec<u8>> { None }
    /// (núcleos físicos, linhas de execução)
    fn nucleos(&self) -> (u32, u32);
    /// (total, livre) em bytes
    fn memoria(&self) -> (u64, u64);
}

const CPU: &str = r"HARDWARE\DESCRIPTION\System\CentralProcessor\0";
const BIOS: &str = r"HARDWARE\DESCRIPTION\System\BIOS";
/// A classe "Adaptadores de vídeo" do Windows.
const VIDEO: &str = r"SYSTEM\CurrentControlSet\Control\Class\{4d36e968-e325-11ce-bfc1-08002be10318}";
/// Textos de fábrica que não dizem nada para a pessoa.
const VAZIOS: [&str; 6] = ["to be filled by o.e.m.", "default string", "system product name", "system manufacturer", "not applicable", "none"];

/// Tira espaços repetidos e os textos de fábrica que não dizem nada.
fn limpo(v: Option<String>) -> String {
    let t = v.unwrap_or_default().split_whitespace().collect::<Vec<_>>().join(" ");
    if VAZIOS.contains(&t.to_lowercase().as_str()) { String::new() } else { t }
}

/// Junta tudo o que a fonte sabe; o que faltar fica vazio, em vez de falhar a tela inteira.
pub fn montar(f: &dyn Fonte) -> Hardware {
    let (nucleos, linhas) = f.nucleos();
    let processador = Processador {
        nome: limpo(f.texto(CPU, "ProcessorNameString")),
        fabricante: limpo(f.texto(CPU, "VendorIdentifier")),
        nucleos,
        linhas,
        mhz: f.numero(CPU, "~MHz").unwrap_or(0).min(u64::from(u32::MAX)) as u32,
    };
    let (total, livre) = f.memoria();
    let placa = Placa {
        fabricante: limpo(f.texto(BIOS, "BaseBoardManufacturer")),
        modelo: limpo(f.texto(BIOS, "BaseBoardProduct")),
        computador: [limpo(f.texto(BIOS, "SystemManufacturer")), limpo(f.texto(BIOS, "SystemProductName"))]
            .into_iter().filter(|s| !s.is_empty()).collect::<Vec<_>>().join(" "),
        bios: [limpo(f.texto(BIOS, "BIOSVendor")), limpo(f.texto(BIOS, "BIOSVersion"))].into_iter().filter(|s| !s.is_empty()).collect::<Vec<_>>().join(" "),
        bios_data: limpo(f.texto(BIOS, "BIOSReleaseDate")),
    };
    let mut videos: Vec<Video> = Vec::new();
    // Só as subchaves numéricas (0000, 0001…) são placas; "Properties" e outras ficam de fora.
    for sub in f.subchaves(VIDEO).into_iter().filter(|s| s.len() == 4 && s.bytes().all(|b| b.is_ascii_digit())) {
        let chave = format!(r"{VIDEO}\{sub}");
        let nome = limpo(f.texto(&chave, "DriverDesc"));
        if nome.is_empty() {
            continue;
        }
        let memoria = f.numero(&chave, "HardwareInformation.qwMemorySize").or_else(|| f.numero(&chave, "HardwareInformation.MemorySize")).filter(|m| *m > 0);
        let v = Video { nome, memoria, driver: limpo(f.texto(&chave, "DriverVersion")) };
        // A mesma placa pode aparecer duas vezes (driver antigo e novo); fica uma só, com a maior memória.
        match videos.iter_mut().find(|x| x.nome == v.nome) {
            Some(x) => if v.memoria > x.memoria { *x = v },
            None => videos.push(v),
        }
    }
    Hardware { processador, memoria: Memoria { total, livre }, placa, videos }
}

#[cfg(windows)]
pub(crate) mod sistema {
    use std::{ffi::OsStr, os::windows::ffi::OsStrExt, ptr::null_mut};
    use windows_sys::Win32::System::{Registry::*, SystemInformation::*};

    fn largo(s: &str) -> Vec<u16> {
        OsStr::new(s).encode_wide().chain(Some(0)).collect()
    }

    /// `HKCU\…` lê da conta da pessoa; o resto, da máquina.
    fn raiz(chave: &str) -> (HKEY, Vec<u16>) {
        match chave.strip_prefix(r"HKCU\") {
            Some(resto) => (HKEY_CURRENT_USER, largo(resto)),
            None => (HKEY_LOCAL_MACHINE, largo(chave)),
        }
    }

    pub struct Windows;

    impl super::Fonte for Windows {
        fn texto(&self, chave: &str, nome: &str) -> Option<String> {
            let ((r0, c), n) = (raiz(chave), largo(nome));
            let mut buf = vec![0u16; 512];
            let mut tam = (buf.len() * 2) as u32;
            // SAFETY: vetores terminados em zero; `buf` tem `tam` bytes e a função escreve no máximo isso.
            let r = unsafe { RegGetValueW(r0, c.as_ptr(), n.as_ptr(), RRF_RT_REG_SZ, null_mut(), buf.as_mut_ptr().cast(), &mut tam) };
            if r != 0 {
                return None;
            }
            let fim = buf.iter().position(|&u| u == 0).unwrap_or(buf.len());
            Some(String::from_utf16_lossy(&buf[..fim]))
        }

        fn numero(&self, chave: &str, nome: &str) -> Option<u64> {
            let ((r0, c), n) = (raiz(chave), largo(nome));
            let mut v = [0u8; 8];
            let mut tam = 8u32;
            // SAFETY: 8 bytes de saída; DWORD, QWORD ou binário curto (a memória de vídeo às vezes vem assim).
            let r = unsafe { RegGetValueW(r0, c.as_ptr(), n.as_ptr(), RRF_RT_REG_DWORD | RRF_RT_REG_QWORD | RRF_RT_REG_BINARY, null_mut(), v.as_mut_ptr().cast(), &mut tam) };
            (r == 0 && (tam == 4 || tam == 8)).then(|| u64::from_le_bytes(v))
        }

        fn subchaves(&self, chave: &str) -> Vec<String> {
            let (r0, c) = raiz(chave);
            let mut h: HKEY = null_mut();
            // SAFETY: abre só para ler; `h` é fechado abaixo.
            if unsafe { RegOpenKeyExW(r0, c.as_ptr(), 0, KEY_READ, &mut h) } != 0 {
                return Vec::new();
            }
            let mut nomes = Vec::new();
            for i in 0..4096u32 {
                let mut buf = [0u16; 256];
                let mut tam = buf.len() as u32;
                // SAFETY: `buf` tem `tam` caracteres; os ponteiros opcionais vão nulos.
                let r = unsafe { RegEnumKeyExW(h, i, buf.as_mut_ptr(), &mut tam, null_mut(), null_mut(), null_mut(), null_mut()) };
                if r != 0 {
                    break;
                }
                nomes.push(String::from_utf16_lossy(&buf[..tam as usize]));
            }
            // SAFETY: `h` foi aberto acima.
            unsafe { RegCloseKey(h) };
            nomes
        }

        fn valores(&self, chave: &str) -> Vec<String> {
            let (r0, c) = raiz(chave);
            let mut h: HKEY = null_mut();
            // SAFETY: abre só para ler; `h` é fechado abaixo.
            if unsafe { RegOpenKeyExW(r0, c.as_ptr(), 0, KEY_READ, &mut h) } != 0 {
                return Vec::new();
            }
            let mut nomes = Vec::new();
            for i in 0..1024u32 {
                let mut buf = [0u16; 512];
                let mut tam = buf.len() as u32;
                // SAFETY: `buf` tem `tam` caracteres; tipo e dados não são pedidos.
                let r = unsafe { RegEnumValueW(h, i, buf.as_mut_ptr(), &mut tam, null_mut(), null_mut(), null_mut(), null_mut()) };
                if r != 0 {
                    break;
                }
                nomes.push(String::from_utf16_lossy(&buf[..tam as usize]));
            }
            // SAFETY: `h` foi aberto acima.
            unsafe { RegCloseKey(h) };
            nomes
        }

        fn binario(&self, chave: &str, nome: &str) -> Option<Vec<u8>> {
            let ((r0, c), n) = (raiz(chave), largo(nome));
            let mut v = vec![0u8; 64];
            let mut tam = 64u32;
            // SAFETY: `v` tem `tam` bytes e a função escreve no máximo isso.
            let r = unsafe { RegGetValueW(r0, c.as_ptr(), n.as_ptr(), RRF_RT_REG_BINARY, null_mut(), v.as_mut_ptr().cast(), &mut tam) };
            (r == 0).then(|| { v.truncate(tam as usize); v })
        }

        fn nucleos(&self) -> (u32, u32) {
            let mut tam = 0u32;
            // SAFETY: primeira chamada só pergunta o tamanho.
            unsafe { GetLogicalProcessorInformation(null_mut(), &mut tam) };
            let n = tam as usize / std::mem::size_of::<SYSTEM_LOGICAL_PROCESSOR_INFORMATION>();
            let mut v: Vec<SYSTEM_LOGICAL_PROCESSOR_INFORMATION> = Vec::with_capacity(n);
            // SAFETY: o vetor tem espaço para `tam` bytes; o tamanho devolvido diz quantos itens foram escritos.
            let ok = unsafe { GetLogicalProcessorInformation(v.as_mut_ptr(), &mut tam) } != 0;
            if ok {
                // SAFETY: a chamada escreveu esses itens no espaço reservado.
                unsafe { v.set_len(tam as usize / std::mem::size_of::<SYSTEM_LOGICAL_PROCESSOR_INFORMATION>()) };
            }
            let nucleos = v.iter().filter(|i| i.Relationship == RelationProcessorCore).count() as u32;
            let linhas = v.iter().filter(|i| i.Relationship == RelationProcessorCore).map(|i| i.ProcessorMask.count_ones()).sum::<u32>();
            let linhas = if linhas == 0 { std::thread::available_parallelism().map_or(0, |n| n.get() as u32) } else { linhas };
            (nucleos, linhas)
        }

        fn memoria(&self) -> (u64, u64) {
            // SAFETY: estrutura simples com o tamanho preenchido, como a função pede.
            let mut m: MEMORYSTATUSEX = unsafe { std::mem::zeroed() };
            m.dwLength = std::mem::size_of::<MEMORYSTATUSEX>() as u32;
            // SAFETY: `m` está preenchida com o próprio tamanho e vive até o fim da chamada.
            if unsafe { GlobalMemoryStatusEx(&mut m) } == 0 {
                return (0, 0);
            }
            (m.ullTotalPhys, m.ullAvailPhys)
        }
    }
}

/// Lê o hardware deste computador (permissão `sistema.ler`). Só lê: nada é gravado nem enviado.
#[tauri::command]
pub fn hardware_ler(app: AppHandle) -> Result<Hardware, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "sistema.ler")?;
    #[cfg(windows)]
    let lido = Ok(montar(&sistema::Windows));
    #[cfg(not(windows))]
    let lido = Err("o painel de hardware só funciona no Windows".into());
    lido
}

#[cfg(test)]
mod testes {
    use super::*;
    use std::collections::HashMap;

    #[derive(Default)]
    struct Falsa { textos: HashMap<(String, String), String>, numeros: HashMap<(String, String), u64>, subs: HashMap<String, Vec<String>> }
    impl Falsa {
        fn t(mut self, c: &str, n: &str, v: &str) -> Self { self.textos.insert((c.into(), n.into()), v.into()); self }
        fn n(mut self, c: &str, n: &str, v: u64) -> Self { self.numeros.insert((c.into(), n.into()), v); self }
    }
    impl Fonte for Falsa {
        fn texto(&self, c: &str, n: &str) -> Option<String> { self.textos.get(&(c.into(), n.into())).cloned() }
        fn numero(&self, c: &str, n: &str) -> Option<u64> { self.numeros.get(&(c.into(), n.into())).copied() }
        fn subchaves(&self, c: &str) -> Vec<String> { self.subs.get(c).cloned().unwrap_or_default() }
        fn nucleos(&self) -> (u32, u32) { (8, 16) }
        fn memoria(&self) -> (u64, u64) { (32 << 30, 20 << 30) }
    }

    #[test]
    fn monta_o_painel_com_dados_ficticios() {
        let v0 = format!(r"{VIDEO}\0000");
        let v1 = format!(r"{VIDEO}\0001");
        let v2 = format!(r"{VIDEO}\0002");
        let mut f = Falsa::default()
            .t(CPU, "ProcessorNameString", "  Processador   Exemplo 9000  ").t(CPU, "VendorIdentifier", "FabricanteX").n(CPU, "~MHz", 3600)
            .t(BIOS, "BaseBoardManufacturer", "Placas Teste").t(BIOS, "BaseBoardProduct", "PT-100").t(BIOS, "SystemManufacturer", "To Be Filled By O.E.M.")
            .t(BIOS, "SystemProductName", "Desktop Teste").t(BIOS, "BIOSVendor", "BIOS Fict").t(BIOS, "BIOSVersion", "1.2").t(BIOS, "BIOSReleaseDate", "01/02/2026")
            .t(&v0, "DriverDesc", "Vídeo Teste 1").n(&v0, "HardwareInformation.MemorySize", 4 << 30).t(&v0, "DriverVersion", "31.0")
            .t(&v1, "DriverDesc", "Vídeo Teste 1").n(&v1, "HardwareInformation.qwMemorySize", 8 << 30)
            .t(&v2, "DriverDesc", "Vídeo Teste 2");
        f.subs.insert(VIDEO.into(), vec!["0000".into(), "0001".into(), "0002".into(), "Properties".into(), "0003".into()]);
        let h = montar(&f);
        assert_eq!(h.processador, Processador { nome: "Processador Exemplo 9000".into(), fabricante: "FabricanteX".into(), nucleos: 8, linhas: 16, mhz: 3600 });
        assert_eq!(h.memoria, Memoria { total: 32 << 30, livre: 20 << 30 });
        assert_eq!((h.placa.fabricante.as_str(), h.placa.modelo.as_str(), h.placa.computador.as_str()), ("Placas Teste", "PT-100", "Desktop Teste"));
        assert_eq!((h.placa.bios.as_str(), h.placa.bios_data.as_str()), ("BIOS Fict 1.2", "01/02/2026"));
        // A placa repetida fica uma só, com a maior memória; a sem memória aparece sem número; 0003 sem nome sai.
        assert_eq!(h.videos.iter().map(|v| (v.nome.as_str(), v.memoria)).collect::<Vec<_>>(), [("Vídeo Teste 1", Some(8 << 30)), ("Vídeo Teste 2", None)]);
    }

    #[test]
    fn sem_dados_a_tela_mostra_vazio_em_vez_de_falhar() {
        let h = montar(&Falsa::default());
        assert!(h.processador.nome.is_empty() && h.placa.modelo.is_empty() && h.videos.is_empty());
    }

    #[test]
    fn hardware_so_tem_a_permissao_de_ler_o_sistema() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo hardware no ponte.json");
        assert_eq!((m.etapa.as_str(), m.permissoes.clone()), ("E051", vec!["sistema.ler".to_string()]));
    }
}
