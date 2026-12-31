//! Explorador de arquivos (SPEC-40 E019), parte 3: copiar, mover, renomear e mandar para a lixeira, sempre dentro das
//! pastas da pessoa, sem sobrescrever nada e com cada ação no registro da ponte (E007). Copiar, mover e renomear
//! podem ser desfeitos pelo registro; o que vai para a lixeira volta pela Lixeira do Windows.

use std::{
    fs,
    path::{Path, PathBuf},
};

use tauri::{AppHandle, Manager};

use crate::{
    arquivos,
    explorador::{conferir_pasta, MODULO},
    ponte::{self, Desfazer, Entrada},
};

/// Um arquivo ou uma pasta de dentro das raízes; nunca a própria raiz nem um atalho simbólico.
pub fn conferir_item(caminho: &str, pastas: &[PathBuf]) -> Result<PathBuf, String> {
    if fs::symlink_metadata(caminho).is_ok_and(|m| m.file_type().is_symlink()) {
        return Err("atalhos simbólicos não são mexidos pelo explorador".into());
    }
    let real = fs::canonicalize(caminho).map_err(|_| "o item não existe mais".to_string())?;
    if pastas.iter().any(|p| real == *p) {
        return Err("as pastas principais não podem ser mexidas".into());
    }
    if !pastas.iter().any(|p| real.starts_with(p)) {
        return Err("o item está fora das pastas do explorador".into());
    }
    Ok(real)
}

/// Nome que o Windows aceita: sem \ / : * ? " < > |, sem ponto ou espaço no fim e sem nomes reservados (CON, COM1...).
pub fn conferir_nome(nome: &str) -> Result<&str, String> {
    let n = nome.trim();
    let base = n.split('.').next().unwrap_or("").trim_end().to_ascii_uppercase();
    let numerado = base.len() == 4 && (base.starts_with("COM") || base.starts_with("LPT")) && base.as_bytes()[3].is_ascii_digit();
    let reservado = ["CON", "PRN", "AUX", "NUL"].contains(&base.as_str()) || numerado;
    if n.is_empty() || n == "." || n == ".." || n.len() > 255 || n.ends_with('.') || reservado || n.chars().any(|c| c < ' ' || "\\/:*?\"<>|".contains(c)) {
        return Err("nome inválido: não use \\ / : * ? \" < > |, ponto no fim nem nomes reservados do Windows".into());
    }
    Ok(n)
}

fn existe(p: &Path) -> bool {
    fs::symlink_metadata(p).is_ok()
}

/// Um caminho livre na pasta: "Planta.dwg", senão "Planta (2).dwg", "Planta (3).dwg"; pasta ganha o número no fim.
pub fn destino_livre(pasta: &Path, nome: &str, e_pasta: bool) -> PathBuf {
    let alvo = pasta.join(nome);
    if !existe(&alvo) {
        return alvo;
    }
    let p = Path::new(nome);
    let (base, ext) = match (p.file_stem(), p.extension()) {
        (Some(b), Some(e)) if !e_pasta => (b.to_string_lossy().into_owned(), format!(".{}", e.to_string_lossy())),
        _ => (nome.to_string(), String::new()),
    };
    (2..).map(|i| pasta.join(format!("{base} ({i}){ext}"))).find(|c| !existe(c)).expect("sempre há um nome livre")
}

/// Renomeia ou move no mesmo disco e falha se o destino já existir (o `fs::rename` do Windows sobrescreveria).
#[cfg(windows)]
fn mover_sem_sobrescrever(de: &Path, para: &Path) -> Result<(), String> {
    use std::os::windows::ffi::OsStrExt;
    use windows_sys::Win32::Storage::FileSystem::MoveFileExW;
    let largo = |p: &Path| p.as_os_str().encode_wide().chain(Some(0)).collect::<Vec<u16>>();
    let (a, b) = (largo(de), largo(para));
    // SAFETY: os dois vetores terminam em zero e vivem até o fim da chamada; flags 0 = não sobrescrever nem copiar entre discos.
    if unsafe { MoveFileExW(a.as_ptr(), b.as_ptr(), 0) } == 0 {
        return Err("não deu para mover: já existe um item com esse nome ou é outro disco (aí, copie e mande o original para a lixeira)".into());
    }
    Ok(())
}

#[cfg(not(windows))]
fn mover_sem_sobrescrever(de: &Path, para: &Path) -> Result<(), String> {
    if existe(para) {
        return Err("já existe um item com esse nome".into());
    }
    fs::rename(de, para).map_err(|_| "não deu para mover".to_string())
}

fn copiar_tudo(de: &Path, para: &Path) -> std::io::Result<()> {
    if !de.is_dir() {
        return fs::copy(de, para).map(|_| ());
    }
    fs::create_dir(para)?;
    for e in fs::read_dir(de)?.flatten() {
        if !e.file_type()?.is_symlink() {
            copiar_tudo(&e.path(), &para.join(e.file_name()))?;
        }
    }
    Ok(())
}

pub fn nome_de(p: &Path) -> Result<String, String> {
    p.file_name().map(|n| n.to_string_lossy().into_owned()).ok_or_else(|| "item sem nome".into())
}

/// Copia o item para a pasta de destino, com nome livre; devolve onde a cópia ficou. Se falhar no meio, apaga só a cópia.
pub fn copiar(caminho: &str, destino: &str, pastas: &[PathBuf]) -> Result<PathBuf, String> {
    let origem = conferir_item(caminho, pastas)?;
    let (pasta, _) = conferir_pasta(destino, pastas)?;
    if pasta.starts_with(&origem) {
        return Err("não dá para copiar uma pasta para dentro dela mesma".into());
    }
    let alvo = destino_livre(&pasta, &nome_de(&origem)?, origem.is_dir());
    copiar_tudo(&origem, &alvo).map_err(|_| {
        let _ = if alvo.is_dir() { fs::remove_dir_all(&alvo) } else { fs::remove_file(&alvo) };
        "o Windows não deixou copiar".to_string()
    })?;
    Ok(alvo)
}

/// Move o item para a pasta de destino, com nome livre; devolve (de onde saiu, onde ficou).
pub fn mover(caminho: &str, destino: &str, pastas: &[PathBuf]) -> Result<(PathBuf, PathBuf), String> {
    let origem = conferir_item(caminho, pastas)?;
    let (pasta, _) = conferir_pasta(destino, pastas)?;
    if pasta.starts_with(&origem) {
        return Err("não dá para mover uma pasta para dentro dela mesma".into());
    }
    if origem.parent() == Some(pasta.as_path()) {
        return Err("o item já está nessa pasta".into());
    }
    let alvo = destino_livre(&pasta, &nome_de(&origem)?, origem.is_dir());
    mover_sem_sobrescrever(&origem, &alvo)?;
    Ok((origem, alvo))
}

/// Troca o nome do item na mesma pasta; devolve (nome antigo, nome novo) em caminhos completos.
pub fn renomear(caminho: &str, novo: &str, pastas: &[PathBuf]) -> Result<(PathBuf, PathBuf), String> {
    let origem = conferir_item(caminho, pastas)?;
    let alvo = origem.parent().ok_or("item sem pasta")?.join(conferir_nome(novo)?);
    if alvo == origem {
        return Err("o nome é o mesmo".into());
    }
    mover_sem_sobrescrever(&origem, &alvo)?;
    Ok((origem, alvo))
}

/// Desfaz um mover ou renomear: volta `para` ao lugar `de`, se `de` continua livre e dentro das pastas da pessoa.
pub fn desfazer_mover(de: &str, para: &str, pastas: &[PathBuf]) -> Result<(), String> {
    let atual = conferir_item(para, pastas)?;
    let antigo = PathBuf::from(de);
    let pai = antigo.parent().ok_or("caminho antigo sem pasta")?;
    conferir_pasta(&pai.to_string_lossy(), pastas)?;
    mover_sem_sobrescrever(&atual, &antigo)
}

/// Desfaz uma cópia mandando a cópia para a lixeira (nada é apagado de vez).
pub fn desfazer_copia(caminho: &str, pastas: &[PathBuf]) -> Result<(), String> {
    lixeira(&conferir_item(caminho, pastas)?)
}

/// O caminho sem o prefixo \\?\ que o canonicalize põe no Windows (o SHFileOperation e o tar.exe não o aceitam).
pub fn caminho_simples(p: &Path) -> String {
    let texto = p.to_string_lossy();
    match texto.strip_prefix(r"\\?\UNC\") {
        Some(resto) => format!(r"\\{resto}"),
        None => texto.strip_prefix(r"\\?\").unwrap_or(&texto).to_string(),
    }
}

/// Manda para a Lixeira do Windows. Se o item não couber nela (ou for de rede), o próprio Windows avisa antes de apagar.
#[cfg(windows)]
pub fn lixeira(item: &Path) -> Result<(), String> {
    use std::os::windows::ffi::OsStrExt;
    use windows_sys::Win32::UI::Shell::{
        SHFileOperationW, FOF_ALLOWUNDO, FOF_NOCONFIRMATION, FOF_NOERRORUI, FOF_SILENT, FOF_WANTNUKEWARNING, FO_DELETE, SHFILEOPSTRUCTW,
    };
    let simples = caminho_simples(item);
    let de: Vec<u16> = std::ffi::OsStr::new(&simples).encode_wide().chain([0, 0]).collect();
    // SAFETY: estrutura zerada é válida (ponteiros nulos); `de` termina em zero duplo e vive até o fim da chamada.
    let mut op: SHFILEOPSTRUCTW = unsafe { std::mem::zeroed() };
    op.wFunc = FO_DELETE as _;
    op.pFrom = de.as_ptr();
    op.fFlags = (FOF_ALLOWUNDO | FOF_NOCONFIRMATION | FOF_NOERRORUI | FOF_SILENT | FOF_WANTNUKEWARNING) as _;
    // SAFETY: `op` aponta para dados válidos durante a chamada.
    let r = unsafe { SHFileOperationW(&mut op) };
    if r != 0 || op.fAnyOperationsAborted != 0 {
        return Err("o Windows não mandou o item para a lixeira".into());
    }
    Ok(())
}

#[cfg(not(windows))]
pub fn lixeira(_item: &Path) -> Result<(), String> {
    Err("a lixeira só funciona no Windows".into())
}

pub fn texto(p: &Path) -> String {
    p.to_string_lossy().into_owned()
}

/// Contenção temporária: recusa antes de qualquer operação de arquivo até a validação de segurança.
pub fn exigir_escrita_segura() -> Result<(), String> {
    Err("explorador temporariamente em modo somente leitura".into())
}

/// Confere a permissão, roda a ação fora da linha principal e grava no registro da ponte.
pub async fn agir<T: Send + 'static>(
    app: &AppHandle,
    modulo: &'static str,
    permissao: &'static str,
    acao: impl FnOnce(&[PathBuf]) -> Result<T, String> + Send + 'static,
    registro: impl FnOnce(T) -> (String, Option<Desfazer>),
) -> Result<Entrada, String> {
    exigir_escrita_segura()?;
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, modulo, permissao)?;
    let feito = tauri::async_runtime::spawn_blocking(move || acao(&arquivos::pastas_da_pessoa())).await.map_err(|e| e.to_string())??;
    let (resumo, desfazer) = registro(feito);
    ponte::registrar(&pasta, modulo, permissao, resumo, desfazer)
}

/// Copia um item para a pasta do outro painel (permissão `arq.escrever`); desfazer manda a cópia para a lixeira.
#[tauri::command]
pub async fn explorador_copiar(app: AppHandle, caminho: String, destino: String) -> Result<Entrada, String> {
    agir(&app, MODULO, "arq.escrever", move |p| copiar(&caminho, &destino, p), |alvo| {
        (format!("Copiou {} no explorador", nome_de(&alvo).unwrap_or_default()), Some(Desfazer::Copia { caminho: texto(&alvo) }))
    })
    .await
}

/// Move um item para a pasta do outro painel (permissão `arq.escrever`); desfazer volta o item.
#[tauri::command]
pub async fn explorador_mover(app: AppHandle, caminho: String, destino: String) -> Result<Entrada, String> {
    agir(&app, MODULO, "arq.escrever", move |p| mover(&caminho, &destino, p), |(de, para)| {
        (format!("Moveu {} no explorador", nome_de(&para).unwrap_or_default()), Some(Desfazer::Mover { de: texto(&de), para: texto(&para) }))
    })
    .await
}

/// Renomeia um item (permissão `arq.escrever`); desfazer volta o nome antigo.
#[tauri::command]
pub async fn explorador_renomear(app: AppHandle, caminho: String, nome: String) -> Result<Entrada, String> {
    agir(&app, MODULO, "arq.escrever", move |p| renomear(&caminho, &nome, p), |(de, para)| {
        let resumo = format!("Renomeou {} para {}", nome_de(&de).unwrap_or_default(), nome_de(&para).unwrap_or_default());
        (resumo, Some(Desfazer::Mover { de: texto(&de), para: texto(&para) }))
    })
    .await
}

/// Manda um item para a Lixeira do Windows (permissão `arq.lixeira`); volta pela própria Lixeira.
#[tauri::command]
pub async fn explorador_lixeira(app: AppHandle, caminho: String) -> Result<Entrada, String> {
    agir(&app, MODULO, "arq.lixeira", move |p| { let item = conferir_item(&caminho, p)?; lixeira(&item).map(|_| item) }, |item| {
        (format!("Mandou {} para a lixeira", nome_de(&item).unwrap_or_default()), None)
    })
    .await
}

#[cfg(test)]
mod testes {
    use super::*;

    fn raiz(nome: &str) -> PathBuf {
        let p = std::env::temp_dir().join(format!("nordtool-acoes-{nome}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&p);
        fs::create_dir_all(p.join("Obras").join("Next")).unwrap();
        fs::create_dir_all(p.join("Destino")).unwrap();
        fs::write(p.join("Obras").join("planta.dwg"), b"x").unwrap();
        fs::canonicalize(&p).unwrap()
    }

    fn s(p: &Path) -> String {
        p.to_string_lossy().into_owned()
    }

    #[test]
    fn escrita_temporariamente_bloqueada() {
        assert!(exigir_escrita_segura().is_err());
    }

    #[test]
    fn nomes_que_o_windows_recusa() {
        assert_eq!(conferir_nome("  Planta nova.dwg "), Ok("Planta nova.dwg"));
        for ruim in ["", "..", "a/b", "a:b", "x?", "fim.", "CON", "com1.txt", "LPT9", "nul.dwg"] {
            assert!(conferir_nome(ruim).is_err(), "{ruim}");
        }
        assert!(conferir_nome("COM10").is_ok() && conferir_nome("Console.txt").is_ok());
    }

    #[test]
    fn copia_sem_sobrescrever_e_desfaz_mover_e_renomear() {
        let r = raiz("ops");
        let pastas = [r.clone()];
        let planta = r.join("Obras").join("planta.dwg");
        let c1 = copiar(&s(&planta), &s(&r.join("Obras")), &pastas).unwrap();
        assert_eq!(nome_de(&c1).unwrap(), "planta (2).dwg");
        let pasta = copiar(&s(&r.join("Obras")), &s(&r.join("Destino")), &pastas).unwrap();
        assert!(pasta.join("Next").is_dir() && pasta.join("planta (2).dwg").is_file());
        assert!(copiar(&s(&r.join("Obras")), &s(&r.join("Obras").join("Next")), &pastas).is_err(), "pasta dentro dela mesma");

        let (de, para) = renomear(&s(&planta), "Planta A.dwg", &pastas).unwrap();
        assert!(!de.exists() && para.is_file());
        assert!(renomear(&s(&para), "planta (2).dwg", &pastas).is_err(), "não sobrescreve");
        desfazer_mover(&s(&de), &s(&para), &pastas).unwrap();
        assert!(planta.is_file());

        let (de, para) = mover(&s(&planta), &s(&r.join("Destino")), &pastas).unwrap();
        assert_eq!(para, r.join("Destino").join("planta.dwg"));
        assert!(mover(&s(&para), &s(&r.join("Destino")), &pastas).is_err(), "já está nessa pasta");
        desfazer_mover(&s(&de), &s(&para), &pastas).unwrap();
        assert!(planta.is_file() && !para.exists());
        let _ = fs::remove_dir_all(&r);
    }

    #[test]
    fn nao_mexe_na_raiz_nem_fora_dela() {
        let r = raiz("limites");
        let pastas = [r.join("Obras")];
        assert!(conferir_item(&s(&r.join("Obras")), &pastas).is_err(), "raiz");
        assert!(conferir_item(&s(&r.join("Destino")), &pastas).is_err(), "fora");
        assert!(mover(&s(&r.join("Obras").join("planta.dwg")), &s(&r.join("Destino")), &pastas).is_err());
        assert!(desfazer_mover(&s(&r.join("Destino").join("x.dwg")), &s(&r.join("Obras").join("planta.dwg")), &pastas).is_err());
        let _ = fs::remove_dir_all(&r);
    }
}
