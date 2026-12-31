//! Cofre do Windows (Gerenciador de Credenciais): guarda só o token do aparelho do NordTool, nunca a senha.
//! A tela pede por três comandos; o valor não passa de 4 KB e fica num único item do cofre.

use keyring::Entry;

const SERVICO: &str = "NordTool";
const CONTA: &str = "aparelho";
/// O token do aparelho tem poucas centenas de bytes; 4 KB recusa qualquer outra coisa.
pub const LIMITE_BYTES: usize = 4096;

fn item() -> Result<Entry, String> {
    Entry::new(SERVICO, CONTA).map_err(|_| "cofre indisponível".to_string())
}

/// Confere o valor antes de gravar: não vazio, até 4 KB e sem caracteres de controle.
pub fn valor_aceito(valor: &str) -> bool {
    !valor.is_empty() && valor.len() <= LIMITE_BYTES && !valor.chars().any(char::is_control)
}

#[tauri::command]
pub fn cofre_ler() -> Result<Option<String>, String> {
    match item()?.get_password() {
        Ok(valor) => Ok(Some(valor)),
        Err(keyring::Error::NoEntry) => Ok(None),
        Err(_) => Err("não deu para ler o cofre".into()),
    }
}

#[tauri::command]
pub fn cofre_gravar(valor: String) -> Result<(), String> {
    if !valor_aceito(&valor) {
        return Err("valor recusado".into());
    }
    item()?.set_password(&valor).map_err(|_| "não deu para gravar no cofre".to_string())
}

#[tauri::command]
pub fn cofre_apagar() -> Result<(), String> {
    match item()?.delete_credential() {
        Ok(()) | Err(keyring::Error::NoEntry) => Ok(()),
        Err(_) => Err("não deu para apagar do cofre".into()),
    }
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn aceita_token_comum() {
        assert!(valor_aceito("{\"token\":\"abc\",\"api\":\"https://api.exemplo\"}"));
    }

    #[test]
    fn recusa_vazio_grande_e_controle() {
        assert!(!valor_aceito(""));
        assert!(!valor_aceito(&"a".repeat(LIMITE_BYTES + 1)));
        assert!(!valor_aceito("linha\nnova"));
    }
}
