//! Teste de rede, parte 1 (SPEC-40 E092): diagnóstico guiado e ping pelo ICMP do próprio Windows, sem programa de
//! fora. Mede o roteador, o servidor de DNS e um endereço público, e quanto tempo um nome leva para resolver. Só mede:
//! não muda nada na rede. A regra do diagnóstico fica na tela (utils/testeRede.ts), num lugar só e testada.

use std::net::{Ipv4Addr, ToSocketAddrs};
use std::time::Instant;

use serde::Serialize;
use tauri::{AppHandle, Manager};

use crate::ponte;

pub const MODULO: &str = "rede";
/// Endereços públicos para o ping, tentados em ordem: DNS abertos que respondem ICMP.
pub const PUBLICOS: [Ipv4Addr; 2] = [Ipv4Addr::new(1, 1, 1, 1), Ipv4Addr::new(8, 8, 8, 8)];
/// Nome resolvido para medir o DNS.
pub const NOME: &str = "one.one.one.one:443";
const ESPERA_MS: u32 = 1500;

/// O que o teste mediu. Cada tempo em ms, ou nada quando não houve resposta.
#[derive(Serialize, Clone, Debug, PartialEq, Default)]
pub struct Medidas {
    pub roteador: Option<String>,
    pub roteador_ms: Option<u32>,
    pub dns: Option<String>,
    pub dns_ms: Option<u32>,
    pub publico_ms: Option<u32>,
    pub nome_ms: Option<u32>,
}

/// O primeiro tempo que responder, na ordem dada.
pub fn primeiro(tentativas: impl IntoIterator<Item = Option<u32>>) -> Option<u32> {
    tentativas.into_iter().flatten().next()
}

fn resolver() -> Option<u32> {
    let inicio = Instant::now();
    NOME.to_socket_addrs().ok()?.next()?;
    Some(inicio.elapsed().as_millis().min(u32::MAX as u128) as u32)
}

#[cfg(windows)]
fn medir() -> Medidas {
    let (roteador, dns) = sistema::enderecos();
    Medidas {
        roteador_ms: roteador.and_then(|ip| sistema::ping(ip, ESPERA_MS)),
        dns_ms: dns.and_then(|ip| sistema::ping(ip, ESPERA_MS)),
        publico_ms: primeiro(PUBLICOS.iter().map(|ip| sistema::ping(*ip, ESPERA_MS))),
        nome_ms: resolver(),
        roteador: roteador.map(|i| i.to_string()),
        dns: dns.map(|i| i.to_string()),
    }
}

#[cfg(windows)]
mod sistema {
    use std::net::Ipv4Addr;
    use std::ptr::{addr_of, null};
    use windows_sys::Win32::NetworkManagement::IpHelper::{
        GetAdaptersAddresses, IcmpCloseHandle, IcmpCreateFile, IcmpSendEcho, GAA_FLAG_INCLUDE_GATEWAYS, ICMP_ECHO_REPLY, IP_ADAPTER_ADDRESSES_LH,
    };
    use windows_sys::Win32::NetworkManagement::Ndis::IfOperStatusUp;
    use windows_sys::Win32::Networking::WinSock::{AF_INET, SOCKADDR, SOCKADDR_IN};

    /// Tempo de ida e volta em ms de um ping ICMP, ou nada sem resposta.
    pub fn ping(ip: Ipv4Addr, espera_ms: u32) -> Option<u32> {
        // SAFETY: handle do ICMP aberto e fechado aqui; o buffer tem espaço para a resposta e os dados.
        unsafe {
            let h = IcmpCreateFile();
            if h.is_null() || h as isize == -1 { return None; }
            let dados = [0x4Eu8; 32];
            let mut buf = vec![0u8; std::mem::size_of::<ICMP_ECHO_REPLY>() + dados.len() + 8];
            let n = IcmpSendEcho(h, u32::from_ne_bytes(ip.octets()), dados.as_ptr().cast(), dados.len() as u16, null(), buf.as_mut_ptr().cast(), buf.len() as u32, espera_ms);
            IcmpCloseHandle(h);
            let r = buf.as_ptr().cast::<ICMP_ECHO_REPLY>();
            (n > 0 && addr_of!((*r).Status).read() == 0).then(|| addr_of!((*r).RoundTripTime).read())
        }
    }

    fn ipv4(s: *const SOCKADDR) -> Option<Ipv4Addr> {
        // SAFETY: endereço vindo da lista do Windows; só lê quando a família é IPv4.
        unsafe {
            if s.is_null() || addr_of!((*s).sa_family).read() != AF_INET { return None; }
            let a = addr_of!((*s.cast::<SOCKADDR_IN>()).sin_addr.S_un.S_addr).read();
            Some(Ipv4Addr::from(a.to_ne_bytes()))
        }
    }

    /// Roteador e servidor de DNS da primeira placa ligada que tem roteador (IPv4).
    pub fn enderecos() -> (Option<Ipv4Addr>, Option<Ipv4Addr>) {
        let mut tam = 16_000u32;
        let mut buf = vec![0u64; tam as usize / 8];
        // SAFETY: a API preenche o buffer com a lista encadeada; uma segunda chamada se ele for pequeno.
        unsafe {
            let mut r = GetAdaptersAddresses(AF_INET as u32, GAA_FLAG_INCLUDE_GATEWAYS, null(), buf.as_mut_ptr().cast(), &mut tam);
            if r == 111 {
                buf = vec![0u64; tam as usize / 8 + 1];
                r = GetAdaptersAddresses(AF_INET as u32, GAA_FLAG_INCLUDE_GATEWAYS, null(), buf.as_mut_ptr().cast(), &mut tam);
            }
            if r != 0 { return (None, None); }
            let mut a = buf.as_ptr().cast::<IP_ADAPTER_ADDRESSES_LH>();
            while !a.is_null() {
                let gw = addr_of!((*a).FirstGatewayAddress).read();
                if addr_of!((*a).OperStatus).read() == IfOperStatusUp && !gw.is_null() {
                    let dns = addr_of!((*a).FirstDnsServerAddress).read();
                    let dns = if dns.is_null() { None } else { ipv4(addr_of!((*dns).Address.lpSockaddr).read()) };
                    return (ipv4(addr_of!((*gw).Address.lpSockaddr).read()), dns);
                }
                a = addr_of!((*a).Next).read();
            }
            (None, None)
        }
    }
}

/// Roda o teste (permissão `rede`). Leva alguns segundos quando algo não responde.
#[tauri::command]
pub async fn rede_diagnosticar(app: AppHandle) -> Result<Medidas, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "rede")?;
    #[cfg(windows)]
    let m: Medidas = tauri::async_runtime::spawn_blocking(medir).await.map_err(|e| e.to_string())?;
    #[cfg(not(windows))]
    let m: Medidas = { let _ = (resolver, ESPERA_MS); return Err("o teste de rede só funciona no Windows".into()) };
    Ok(m)
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn primeiro_tempo_que_responde() {
        assert_eq!(primeiro([None, Some(12), Some(3)]), Some(12));
        assert_eq!(primeiro([None, None]), None);
    }

    #[test]
    fn rede_so_tem_a_permissao_de_rede() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo rede no ponte.json");
        assert_eq!((m.etapa.as_str(), m.permissoes.clone()), ("E092", vec!["rede".to_string()]));
    }
}
