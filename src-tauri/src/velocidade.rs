//! Teste de velocidade do disco, parte 1 (SPEC-40 E054). O exe grava um arquivo de teste numa pasta própria do disco
//! escolhido, lê de volta em sequência e em blocos de 4 KB espalhados, e apaga o arquivo no fim. O arquivo é aberto
//! sem o cache do Windows (FILE_FLAG_NO_BUFFERING), para medir o disco e não a memória, e com FILE_FLAG_DELETE_ON_CLOSE,
//! para sumir mesmo se o teste for interrompido. Nada fora dessa pasta é tocado. O que vira texto a tela decide
//! (utils/velocidadeDisco.ts).

use std::sync::Mutex;

use serde::Serialize;
use tauri::{AppHandle, Manager};

use crate::ponte;

pub const MODULO: &str = "velocidade";
pub const PASTA_TESTE: &str = "NordTool-teste-velocidade";
pub const BLOCO: usize = 1 << 20;
pub const BLOCO_ALEATORIO: usize = 4096;
/// Quanto espaço livre tem de sobrar depois do arquivo de teste, para não apertar o disco.
pub const FOLGA: u64 = 2 << 30;
pub const SEGUNDOS_ALEATORIO: u64 = 3;
pub const MAX_ALEATORIOS: u32 = 200_000;

static RODANDO: Mutex<bool> = Mutex::new(false);

#[derive(Serialize, Clone, Debug, PartialEq, Default)]
pub struct Resultado {
    pub letra: String,
    pub tamanho_mb: u64,
    pub escrita_mb_s: f64,
    pub leitura_mb_s: f64,
    pub aleatoria_iops: f64,
    pub aleatoria_mb_s: f64,
    pub duracao_ms: u64,
}

/// "C", "c:" ou "C:\" viram "C:"; qualquer outra coisa é recusada.
pub fn conferir_letra(letra: &str) -> Result<String, String> {
    let t = letra.trim().trim_end_matches('\\').trim_end_matches(':');
    let mut c = t.chars();
    match (c.next(), c.next()) {
        (Some(l), None) if l.is_ascii_alphabetic() => Ok(format!("{}:", l.to_ascii_uppercase())),
        _ => Err("escolha um disco pela letra, como C:".into()),
    }
}

pub fn tamanho_do_perfil(perfil: &str) -> Result<u64, String> {
    match perfil {
        "rapido" => Ok(64),
        "padrao" => Ok(256),
        "completo" => Ok(1024),
        _ => Err("perfil de teste desconhecido".into()),
    }
}

/// Só testa se, depois de gravar o arquivo, ainda sobram a folga e o próprio tamanho livres.
pub fn cabe(livre: u64, tamanho_mb: u64) -> bool {
    livre >= tamanho_mb.saturating_mul(1 << 20).saturating_mul(2).saturating_add(FOLGA)
}

pub fn mb_por_segundo(bytes: u64, micros: u64) -> f64 {
    if micros == 0 {
        return 0.0;
    }
    let v = bytes as f64 / (1 << 20) as f64 / (micros as f64 / 1_000_000.0);
    (v * 10.0).round() / 10.0
}

/// Gerador simples (xorshift64*) para os dados e as posições; não precisa ser seguro, só não comprimível.
pub fn proximo(estado: &mut u64) -> u64 {
    let mut x = *estado;
    x ^= x >> 12;
    x ^= x << 25;
    x ^= x >> 27;
    *estado = x;
    x.wrapping_mul(0x2545_F491_4F6C_DD1D)
}

/// Posição alinhada a 4 KB dentro do arquivo.
pub fn posicao(estado: &mut u64, tamanho_bytes: u64) -> u64 {
    let blocos = (tamanho_bytes / BLOCO_ALEATORIO as u64).max(1);
    (proximo(estado) % blocos) * BLOCO_ALEATORIO as u64
}

#[cfg(windows)]
mod sistema {
    use super::*;
    use std::{
        alloc::{alloc, dealloc, Layout},
        ffi::OsStr,
        os::windows::ffi::OsStrExt,
        time::Instant,
    };
    use windows_sys::Win32::{
        Foundation::{CloseHandle, GENERIC_READ, GENERIC_WRITE, HANDLE, INVALID_HANDLE_VALUE},
        Storage::FileSystem::{
            CreateDirectoryW, CreateFileW, GetDiskFreeSpaceExW, GetDriveTypeW, ReadFile, RemoveDirectoryW, SetFilePointerEx, WriteFile,
            CREATE_NEW, FILE_ATTRIBUTE_TEMPORARY, FILE_BEGIN, FILE_FLAG_DELETE_ON_CLOSE, FILE_FLAG_NO_BUFFERING, FILE_FLAG_WRITE_THROUGH,
        },
    };

    const DRIVE_REMOVABLE: u32 = 2;
    const DRIVE_FIXED: u32 = 3;

    fn largo(s: &str) -> Vec<u16> {
        OsStr::new(s).encode_wide().chain(Some(0)).collect()
    }

    /// Memória alinhada a 4 KB, que o modo sem cache exige; liberada no fim do teste.
    struct Buffer { ptr: *mut u8, layout: Layout }
    impl Buffer {
        fn novo(tamanho: usize) -> Result<Self, String> {
            let layout = Layout::from_size_align(tamanho, 4096).map_err(|e| e.to_string())?;
            // SAFETY: o layout tem tamanho diferente de zero; o ponteiro nulo é tratado abaixo.
            let ptr = unsafe { alloc(layout) };
            if ptr.is_null() { return Err("sem memória para o teste".into()); }
            Ok(Self { ptr, layout })
        }
    }
    impl Drop for Buffer {
        fn drop(&mut self) {
            // SAFETY: ptr veio de alloc com este mesmo layout.
            unsafe { dealloc(self.ptr, self.layout) }
        }
    }

    struct Arquivo(HANDLE);
    impl Drop for Arquivo {
        fn drop(&mut self) {
            // SAFETY: o handle é válido e só é fechado aqui; o DELETE_ON_CLOSE apaga o arquivo neste momento.
            unsafe { CloseHandle(self.0) };
        }
    }

    fn ir_para(a: &Arquivo, pos: u64) -> Result<(), String> {
        // SAFETY: handle válido; o ponteiro de saída pode ser nulo.
        if unsafe { SetFilePointerEx(a.0, pos as i64, std::ptr::null_mut(), FILE_BEGIN) } == 0 {
            return Err("o Windows não deixou andar no arquivo de teste".into());
        }
        Ok(())
    }

    pub fn testar(letra: &str, tamanho_mb: u64) -> Result<Resultado, String> {
        let raiz = largo(&format!("{letra}\\"));
        // SAFETY: raiz termina em zero.
        let tipo = unsafe { GetDriveTypeW(raiz.as_ptr()) };
        if tipo != DRIVE_FIXED && tipo != DRIVE_REMOVABLE {
            return Err(format!("{letra} não é um disco deste computador"));
        }
        let mut livre = 0u64;
        // SAFETY: raiz termina em zero e os ponteiros são válidos ou nulos.
        if unsafe { GetDiskFreeSpaceExW(raiz.as_ptr(), &mut livre, std::ptr::null_mut(), std::ptr::null_mut()) } == 0 {
            return Err(format!("não deu para ver o espaço livre de {letra}"));
        }
        if !cabe(livre, tamanho_mb) {
            return Err(format!("{letra} não tem espaço livre suficiente para este perfil"));
        }
        let pasta = format!("{letra}\\{PASTA_TESTE}");
        let pasta_w = largo(&pasta);
        // SAFETY: caminho termina em zero; se a pasta já existe, a chamada só falha e seguimos.
        unsafe { CreateDirectoryW(pasta_w.as_ptr(), std::ptr::null()) };
        let agora = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map_or(0, |d| d.as_millis());
        let nome = largo(&format!("{pasta}\\teste-{}-{agora}.bin", std::process::id()));
        let flags = FILE_FLAG_NO_BUFFERING | FILE_FLAG_WRITE_THROUGH | FILE_FLAG_DELETE_ON_CLOSE | FILE_ATTRIBUTE_TEMPORARY;
        // SAFETY: nome termina em zero; CREATE_NEW nunca sobrescreve um arquivo que já exista.
        let h = unsafe { CreateFileW(nome.as_ptr(), GENERIC_READ | GENERIC_WRITE, 0, std::ptr::null(), CREATE_NEW, flags, std::ptr::null_mut()) };
        if h == INVALID_HANDLE_VALUE {
            // SAFETY: caminho termina em zero; só remove se estiver vazia.
            unsafe { RemoveDirectoryW(pasta_w.as_ptr()) };
            return Err(format!("o Windows não deixou criar o arquivo de teste em {letra}"));
        }
        let resultado = medir(&Arquivo(h), letra, tamanho_mb);
        // O arquivo já foi apagado ao fechar; a pasta sai se ficou vazia.
        // SAFETY: caminho termina em zero.
        unsafe { RemoveDirectoryW(pasta_w.as_ptr()) };
        resultado
    }

    fn medir(a: &Arquivo, letra: &str, tamanho_mb: u64) -> Result<Resultado, String> {
        let inicio = Instant::now();
        let buf = Buffer::novo(BLOCO)?;
        let mut estado = 0x9E37_79B9_7F4A_7C15u64 ^ inicio.elapsed().as_nanos() as u64 | 1;
        for i in (0..BLOCO).step_by(8) {
            let v = proximo(&mut estado).to_le_bytes();
            // SAFETY: i + 8 <= BLOCO, dentro do buffer alocado.
            unsafe { std::ptr::copy_nonoverlapping(v.as_ptr(), buf.ptr.add(i), 8) };
        }
        let blocos = tamanho_mb;
        let total = blocos * BLOCO as u64;

        let t = Instant::now();
        for _ in 0..blocos {
            let mut feito = 0u32;
            // SAFETY: buffer alinhado de BLOCO bytes; handle válido.
            if unsafe { WriteFile(a.0, buf.ptr, BLOCO as u32, &mut feito, std::ptr::null_mut()) } == 0 || feito as usize != BLOCO {
                return Err(format!("a gravação em {letra} parou no meio"));
            }
        }
        let escrita = t.elapsed().as_micros() as u64;

        ir_para(a, 0)?;
        let t = Instant::now();
        for _ in 0..blocos {
            let mut lido = 0u32;
            // SAFETY: buffer alinhado de BLOCO bytes; handle válido.
            if unsafe { ReadFile(a.0, buf.ptr, BLOCO as u32, &mut lido, std::ptr::null_mut()) } == 0 || lido as usize != BLOCO {
                return Err(format!("a leitura em {letra} parou no meio"));
            }
        }
        let leitura = t.elapsed().as_micros() as u64;

        let t = Instant::now();
        let mut feitos = 0u32;
        while feitos < MAX_ALEATORIOS && t.elapsed().as_secs() < SEGUNDOS_ALEATORIO {
            ir_para(a, posicao(&mut estado, total))?;
            let mut lido = 0u32;
            // SAFETY: lê 4 KB no começo do buffer alinhado; handle válido.
            if unsafe { ReadFile(a.0, buf.ptr, BLOCO_ALEATORIO as u32, &mut lido, std::ptr::null_mut()) } == 0 || lido as usize != BLOCO_ALEATORIO {
                return Err(format!("a leitura espalhada em {letra} parou no meio"));
            }
            feitos += 1;
        }
        let aleatoria = t.elapsed().as_micros() as u64;
        let iops = if aleatoria == 0 { 0.0 } else { (feitos as f64 / (aleatoria as f64 / 1_000_000.0)).round() };
        Ok(Resultado {
            letra: letra.into(),
            tamanho_mb,
            escrita_mb_s: mb_por_segundo(total, escrita),
            leitura_mb_s: mb_por_segundo(total, leitura),
            aleatoria_iops: iops,
            aleatoria_mb_s: mb_por_segundo(feitos as u64 * BLOCO_ALEATORIO as u64, aleatoria),
            duracao_ms: inicio.elapsed().as_millis() as u64,
        })
    }
}

/// Testa a velocidade de um disco (permissões `sistema.ler` e `arq.escrever`), um teste por vez, e registra.
#[tauri::command]
pub async fn velocidade_testar(app: AppHandle, letra: String, perfil: String) -> Result<Resultado, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "sistema.ler")?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "arq.escrever")?;
    let letra = conferir_letra(&letra)?;
    let tamanho = tamanho_do_perfil(&perfil)?;
    {
        let mut r = RODANDO.lock().unwrap_or_else(|e| e.into_inner());
        if *r {
            return Err("já tem um teste de velocidade rodando".into());
        }
        *r = true;
    }
    #[cfg(windows)]
    let l = letra.clone();
    #[cfg(windows)]
    let feito = tauri::async_runtime::spawn_blocking(move || sistema::testar(&l, tamanho)).await.map_err(|e| e.to_string()).and_then(|r| r);
    #[cfg(not(windows))]
    let feito: Result<Resultado, String> = Err("o teste de velocidade só funciona no Windows".into());
    *RODANDO.lock().unwrap_or_else(|e| e.into_inner()) = false;
    let r = feito?;
    ponte::registrar(&pasta, MODULO, "arq.escrever", format!("Testou a velocidade de {letra} com um arquivo de {tamanho} MB, já apagado"), None)?;
    Ok(r)
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn letra_e_perfil() {
        assert_eq!(conferir_letra("c").unwrap(), "C:");
        assert_eq!(conferir_letra(" d:\\ ").unwrap(), "D:");
        assert!(conferir_letra("CD").is_err());
        assert!(conferir_letra("..\\x").is_err());
        assert!(conferir_letra("1").is_err());
        assert_eq!(tamanho_do_perfil("padrao").unwrap(), 256);
        assert!(tamanho_do_perfil("maximo").is_err());
    }

    #[test]
    fn espaco_e_contas() {
        assert!(!cabe(2 << 30, 64));
        assert!(cabe((2 << 30) + (128 << 20), 64));
        assert_eq!(mb_por_segundo(512 << 20, 1_000_000), 512.0);
        assert_eq!(mb_por_segundo(1 << 20, 0), 0.0);
        let mut e = 7u64;
        for _ in 0..1000 {
            let p = posicao(&mut e, 64 << 20);
            assert!(p < 64 << 20 && p % 4096 == 0);
        }
    }

    #[test]
    fn velocidade_tem_as_permissoes_da_e054() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo velocidade no ponte.json");
        assert_eq!((m.etapa.as_str(), m.permissoes.clone()), ("E054", vec!["sistema.ler".to_string(), "arq.escrever".to_string()]));
    }
}
