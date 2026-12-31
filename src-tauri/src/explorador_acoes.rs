//! Explorador de arquivos (SPEC-40 E019), parte 3: copiar, mover, renomear e mandar para a lixeira, sempre dentro das
//! pastas da pessoa, sem sobrescrever nada e com cada ação no registro da ponte (E007). Copiar, mover e renomear
//! podem ser desfeitos pelo registro; o que vai para a lixeira volta pela Lixeira do Windows.
//! Correção de segurança (revisão do Bento no #566): o destino é reservado de forma atômica (`create_dir` ou
//! `create_new`, nunca "ver se existe e depois gravar"), uma falha limpa só o que esta operação criou e o desfazer
//! confere a identidade do item (`Marca`) antes de mexer.

use std::{
    fs,
    io::{self, ErrorKind},
    path::{Path, PathBuf},
    time::UNIX_EPOCH,
};

use tauri::{AppHandle, Manager};

use crate::{
    arquivos,
    explorador::{conferir_pasta, MODULO},
    ponte::{self, Desfazer, Entrada, Marca},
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

/// Os nomes a tentar, em ordem: "Planta.dwg", "Planta (2).dwg", "Planta (3).dwg"...; pasta ganha o número no fim.
pub fn candidatos(nome: &str, e_pasta: bool) -> impl Iterator<Item = String> + '_ {
    let p = Path::new(nome);
    let (base, ext) = match (p.file_stem(), p.extension()) {
        (Some(b), Some(e)) if !e_pasta => (b.to_string_lossy().into_owned(), format!(".{}", e.to_string_lossy())),
        _ => (nome.to_string(), String::new()),
    };
    std::iter::once(nome.to_string()).chain((2..MAX_TENTATIVAS).map(move |i| format!("{base} ({i}){ext}")))
}

const MAX_TENTATIVAS: u32 = 10_000;

/// Um caminho livre na pasta, só consultado (sem reservar). Para gravar, use `reservar`.
pub fn destino_livre(pasta: &Path, nome: &str, e_pasta: bool) -> PathBuf {
    candidatos(nome, e_pasta).map(|c| pasta.join(c)).find(|c| !existe(c)).unwrap_or_else(|| pasta.join(nome))
}

/// Reserva um nome livre criando, de forma atômica, a pasta (`create_dir`) ou um arquivo vazio (`create_new`). Se
/// outro processo criou o mesmo nome no meio, tenta o próximo; o que voltar foi criado por esta chamada.
pub fn reservar(pasta: &Path, nome: &str, e_pasta: bool) -> Result<PathBuf, String> {
    for c in candidatos(nome, e_pasta) {
        let alvo = pasta.join(c);
        let r = if e_pasta { fs::create_dir(&alvo) } else { fs::OpenOptions::new().write(true).create_new(true).open(&alvo).map(|_| ()) };
        match r {
            Ok(()) => return Ok(alvo),
            Err(e) if e.kind() == ErrorKind::AlreadyExists => continue,
            Err(_) => return Err("o Windows não deixou criar o item no destino".into()),
        }
    }
    Err("não achei um nome livre no destino".into())
}

/// Apaga o que `reservar` criou (e só isso), quando a operação falha no meio.
pub fn soltar_reserva(alvo: &Path) {
    let _ = if fs::symlink_metadata(alvo).is_ok_and(|m| m.is_dir()) { fs::remove_dir_all(alvo) } else { fs::remove_file(alvo) };
}

/// A identidade do item agora: numa pasta, quantos itens, quantos bytes e a mudança mais nova da árvore inteira.
pub fn marca_de(p: &Path) -> Option<Marca> {
    fn somar(p: &Path, m: &mut Marca) -> io::Result<()> {
        let meta = fs::symlink_metadata(p)?;
        m.itens += 1;
        let quando = meta.modified()?.duration_since(UNIX_EPOCH).map_or(0, |d| d.as_nanos() as u64);
        m.modificado = m.modificado.max(quando);
        if meta.is_dir() {
            for e in fs::read_dir(p)? {
                somar(&e?.path(), m)?;
            }
        } else {
            m.bytes += meta.len();
        }
        Ok(())
    }
    let mut m = Marca { pasta: fs::symlink_metadata(p).ok()?.is_dir(), itens: 0, bytes: 0, modificado: 0 };
    somar(p, &mut m).ok()?;
    Some(m)
}

/// Recusa o desfazer se a ação é de antes da marca ou se o item não é mais o mesmo.
fn conferir_marca(item: &Path, marca: Option<&Marca>) -> Result<(), String> {
    match marca {
        None => Err("esta ação é de antes da conferência de segurança; desfaça pelo Windows se precisar".into()),
        Some(m) if marca_de(item).as_ref() != Some(m) => Err("o item mudou depois da ação, então o NordTool não vai mexer nele".into()),
        Some(_) => Ok(()),
    }
}

/// Renomeia ou move no mesmo disco e falha se o destino já existir (o `fs::rename` do Windows sobrescreveria).
#[cfg(windows)]
fn mover_sem_sobrescrever(de: &Path, para: &Path) -> io::Result<()> {
    use std::os::windows::ffi::OsStrExt;
    use windows_sys::Win32::Storage::FileSystem::MoveFileExW;
    let largo = |p: &Path| p.as_os_str().encode_wide().chain(Some(0)).collect::<Vec<u16>>();
    let (a, b) = (largo(de), largo(para));
    // SAFETY: os dois vetores terminam em zero e vivem até o fim da chamada; flags 0 = não sobrescrever nem copiar entre discos.
    if unsafe { MoveFileExW(a.as_ptr(), b.as_ptr(), 0) } == 0 {
        return Err(io::Error::last_os_error());
    }
    Ok(())
}

#[cfg(not(windows))]
fn mover_sem_sobrescrever(de: &Path, para: &Path) -> io::Result<()> {
    if existe(para) {
        return Err(ErrorKind::AlreadyExists.into());
    }
    fs::rename(de, para)
}

fn erro_ao_mover(e: io::Error) -> String {
    if e.kind() == ErrorKind::AlreadyExists {
        "já existe um item com esse nome".into()
    } else {
        "não deu para mover: em outro disco, copie e mande o original para a lixeira".into()
    }
}

/// Move para o primeiro nome livre; quem decide se está livre é o próprio Windows, na hora de mover.
pub fn mover_para_livre(de: &Path, pasta: &Path, nome: &str, e_pasta: bool) -> Result<PathBuf, String> {
    for c in candidatos(nome, e_pasta) {
        let alvo = pasta.join(c);
        match mover_sem_sobrescrever(de, &alvo) {
            Ok(()) => return Ok(alvo),
            Err(e) if e.kind() == ErrorKind::AlreadyExists => continue,
            Err(e) => return Err(erro_ao_mover(e)),
        }
    }
    Err("não achei um nome livre no destino".into())
}

/// Copia para dentro do que foi reservado: um arquivo vai por cima do arquivo vazio que a reserva criou; numa pasta,
/// cada subpasta nasce com `create_dir` dentro da pasta nova (que é desta operação). Atalhos simbólicos ficam de fora.
fn copiar_para(de: &Path, para: &Path, criada: bool) -> io::Result<()> {
    if !fs::symlink_metadata(de)?.is_dir() {
        return fs::copy(de, para).map(|_| ());
    }
    if !criada {
        fs::create_dir(para)?;
    }
    for e in fs::read_dir(de)? {
        let e = e?;
        if !e.file_type()?.is_symlink() {
            copiar_para(&e.path(), &para.join(e.file_name()), false)?;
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
    let alvo = reservar(&pasta, &nome_de(&origem)?, origem.is_dir())?;
    if copiar_para(&origem, &alvo, true).is_err() {
        soltar_reserva(&alvo);
        return Err("o Windows não deixou copiar".into());
    }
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
    let alvo = mover_para_livre(&origem, &pasta, &nome_de(&origem)?, origem.is_dir())?;
    Ok((origem, alvo))
}

/// Troca o nome do item na mesma pasta; devolve (nome antigo, nome novo) em caminhos completos.
pub fn renomear(caminho: &str, novo: &str, pastas: &[PathBuf]) -> Result<(PathBuf, PathBuf), String> {
    let origem = conferir_item(caminho, pastas)?;
    let alvo = origem.parent().ok_or("item sem pasta")?.join(conferir_nome(novo)?);
    if alvo == origem {
        return Err("o nome é o mesmo".into());
    }
    mover_sem_sobrescrever(&origem, &alvo).map_err(erro_ao_mover)?;
    Ok((origem, alvo))
}

/// Desfaz um mover ou renomear: volta `para` ao lugar `de`, se é o mesmo item, `de` continua livre e dentro das
/// pastas da pessoa.
pub fn desfazer_mover(de: &str, para: &str, marca: Option<&Marca>, pastas: &[PathBuf]) -> Result<(), String> {
    let atual = conferir_item(para, pastas)?;
    conferir_marca(&atual, marca)?;
    let antigo = PathBuf::from(de);
    let pai = antigo.parent().ok_or("caminho antigo sem pasta")?;
    conferir_pasta(&pai.to_string_lossy(), pastas)?;
    mover_sem_sobrescrever(&atual, &antigo).map_err(erro_ao_mover)
}

/// Desfaz uma cópia mandando a cópia para a lixeira (nada é apagado de vez), só se a cópia não mudou.
pub fn desfazer_copia(caminho: &str, marca: Option<&Marca>, pastas: &[PathBuf]) -> Result<(), String> {
    let item = conferir_item(caminho, pastas)?;
    conferir_marca(&item, marca)?;
    lixeira(&item)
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
        (format!("Copiou {} no explorador", nome_de(&alvo).unwrap_or_default()), Some(Desfazer::Copia { marca: marca_de(&alvo), caminho: texto(&alvo) }))
    })
    .await
}

/// Move um item para a pasta do outro painel (permissão `arq.escrever`); desfazer volta o item.
#[tauri::command]
pub async fn explorador_mover(app: AppHandle, caminho: String, destino: String) -> Result<Entrada, String> {
    agir(&app, MODULO, "arq.escrever", move |p| mover(&caminho, &destino, p), |(de, para)| {
        (format!("Moveu {} no explorador", nome_de(&para).unwrap_or_default()), Some(Desfazer::Mover { marca: marca_de(&para), de: texto(&de), para: texto(&para) }))
    })
    .await
}

/// Renomeia um item (permissão `arq.escrever`); desfazer volta o nome antigo.
#[tauri::command]
pub async fn explorador_renomear(app: AppHandle, caminho: String, nome: String) -> Result<Entrada, String> {
    agir(&app, MODULO, "arq.escrever", move |p| renomear(&caminho, &nome, p), |(de, para)| {
        let resumo = format!("Renomeou {} para {}", nome_de(&de).unwrap_or_default(), nome_de(&para).unwrap_or_default());
        (resumo, Some(Desfazer::Mover { marca: marca_de(&para), de: texto(&de), para: texto(&para) }))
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
        let marca = marca_de(&para);
        assert!(desfazer_mover(&s(&de), &s(&para), None, &pastas).is_err(), "sem marca não desfaz");
        desfazer_mover(&s(&de), &s(&para), marca.as_ref(), &pastas).unwrap();
        assert!(planta.is_file());

        let (de, para) = mover(&s(&planta), &s(&r.join("Destino")), &pastas).unwrap();
        assert_eq!(para, r.join("Destino").join("planta.dwg"));
        assert!(mover(&s(&para), &s(&r.join("Destino")), &pastas).is_err(), "já está nessa pasta");
        let marca = marca_de(&para);
        fs::write(&para, b"outro arquivo no mesmo caminho").unwrap();
        assert!(desfazer_mover(&s(&de), &s(&para), marca.as_ref(), &pastas).is_err(), "item mudou: não desfaz");
        assert!(para.is_file() && !planta.exists());
        desfazer_mover(&s(&de), &s(&para), marca_de(&para).as_ref(), &pastas).unwrap();
        assert!(planta.is_file() && !para.exists());
        let _ = fs::remove_dir_all(&r);
    }

    #[test]
    fn reserva_cria_o_nome_e_pula_o_que_ja_existe() {
        let r = raiz("reserva");
        let obras = r.join("Obras");
        fs::write(obras.join("planta (2).dwg"), b"de outra pessoa").unwrap();
        let a = reservar(&obras, "planta.dwg", false).unwrap();
        assert_eq!(a, obras.join("planta (3).dwg"));
        assert_eq!(fs::read(&a).unwrap().len(), 0, "criado vazio por esta chamada");
        assert_eq!(fs::read(obras.join("planta (2).dwg")).unwrap(), b"de outra pessoa", "o que existia fica igual");
        let p = reservar(&obras, "Next", true).unwrap();
        assert_eq!(p, obras.join("Next (2)"));
        assert!(p.is_dir() && obras.join("Next").is_dir());
        soltar_reserva(&p);
        soltar_reserva(&a);
        assert!(!p.exists() && !a.exists() && obras.join("Next").is_dir() && obras.join("planta (2).dwg").is_file());
        let _ = fs::remove_dir_all(&r);
    }

    #[test]
    fn copias_ao_mesmo_tempo_nunca_caem_no_mesmo_nome() {
        let r = raiz("corrida");
        fs::write(r.join("Obras").join("planta.dwg"), vec![7u8; 200_000]).unwrap();
        let pastas = std::sync::Arc::new([r.clone()]);
        let fios: Vec<_> = (0..8)
            .map(|_| {
                let (pastas, origem, destino) = (pastas.clone(), s(&r.join("Obras").join("planta.dwg")), s(&r.join("Destino")));
                std::thread::spawn(move || copiar(&origem, &destino, &pastas[..]).unwrap())
            })
            .collect();
        let mut feitos: Vec<PathBuf> = fios.into_iter().map(|f| f.join().unwrap()).collect();
        feitos.sort();
        feitos.dedup();
        assert_eq!(feitos.len(), 8, "cada cópia ganhou o seu nome");
        assert!(feitos.iter().all(|f| fs::read(f).unwrap() == vec![7u8; 200_000]), "nenhuma cópia por cima de outra");
        let _ = fs::remove_dir_all(&r);
    }

    #[test]
    fn marca_muda_quando_a_arvore_muda() {
        let r = raiz("marca");
        let obras = r.join("Obras");
        let antes = marca_de(&obras).unwrap();
        assert!(antes.pasta && antes.itens == 3 && antes.bytes == 1);
        fs::write(obras.join("Next").join("novo.txt"), b"abc").unwrap();
        let depois = marca_de(&obras).unwrap();
        assert_ne!(antes, depois);
        assert_eq!((depois.itens, depois.bytes), (4, 4));
        assert!(conferir_marca(&obras, Some(&antes)).is_err() && conferir_marca(&obras, Some(&depois)).is_ok());
        let _ = fs::remove_dir_all(&r);
    }

    #[test]
    fn nao_mexe_na_raiz_nem_fora_dela() {
        let r = raiz("limites");
        let pastas = [r.join("Obras")];
        assert!(conferir_item(&s(&r.join("Obras")), &pastas).is_err(), "raiz");
        assert!(conferir_item(&s(&r.join("Destino")), &pastas).is_err(), "fora");
        assert!(mover(&s(&r.join("Obras").join("planta.dwg")), &s(&r.join("Destino")), &pastas).is_err());
        let planta = r.join("Obras").join("planta.dwg");
        assert!(desfazer_mover(&s(&r.join("Destino").join("x.dwg")), &s(&planta), marca_de(&planta).as_ref(), &pastas).is_err());
        let _ = fs::remove_dir_all(&r);
    }
}
