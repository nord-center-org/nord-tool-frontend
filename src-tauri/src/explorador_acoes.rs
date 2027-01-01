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
    ponte::{self, Desfazer, Entrada, Id, Marca},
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

/// Um caminho livre na pasta, só consultado (sem reservar). Para gravar, use `reservar_temporaria` e `publicar`.
pub fn destino_livre(pasta: &Path, nome: &str, e_pasta: bool) -> PathBuf {
    candidatos(nome, e_pasta).map(|c| pasta.join(c)).find(|c| !existe(c)).unwrap_or_else(|| pasta.join(nome))
}

/// Abre o item sem seguir atalhos, com acesso para ler atributos e, se pedido, para renomear ou apagar.
#[cfg(windows)]
fn abrir_item(p: &Path, para_mexer: bool) -> io::Result<fs::File> {
    use std::os::windows::fs::OpenOptionsExt;
    use windows_sys::Win32::Storage::FileSystem::{DELETE, FILE_FLAG_BACKUP_SEMANTICS, FILE_FLAG_OPEN_REPARSE_POINT, FILE_READ_ATTRIBUTES};
    let acesso = if para_mexer { FILE_READ_ATTRIBUTES | DELETE } else { FILE_READ_ATTRIBUTES };
    fs::OpenOptions::new().access_mode(acesso).custom_flags(FILE_FLAG_BACKUP_SEMANTICS | FILE_FLAG_OPEN_REPARSE_POINT).open(p)
}

/// Volume e número do objeto pelo handle aberto: a identidade de verdade do arquivo ou pasta no NTFS.
#[cfg(windows)]
fn id_do_handle(f: &fs::File) -> io::Result<Id> {
    use std::os::windows::io::AsRawHandle;
    use windows_sys::Win32::Storage::FileSystem::{GetFileInformationByHandle, BY_HANDLE_FILE_INFORMATION};
    // SAFETY: estrutura de saída zerada; o handle vive até o fim da chamada.
    let mut info: BY_HANDLE_FILE_INFORMATION = unsafe { std::mem::zeroed() };
    if unsafe { GetFileInformationByHandle(f.as_raw_handle() as _, &mut info) } == 0 {
        return Err(io::Error::last_os_error());
    }
    Ok(Id { volume: u64::from(info.dwVolumeSerialNumber), indice: (u64::from(info.nFileIndexHigh) << 32) | u64::from(info.nFileIndexLow) })
}

/// A identidade do objeto no disco (volume e número do arquivo no Windows; dispositivo e inode nos outros).
pub fn id_de(p: &Path) -> Option<Id> {
    #[cfg(windows)]
    return abrir_item(p, false).and_then(|f| id_do_handle(&f)).ok();
    #[cfg(not(windows))]
    {
        use std::os::unix::fs::MetadataExt;
        let m = fs::symlink_metadata(p).ok()?;
        Some(Id { volume: m.dev(), indice: m.ino() })
    }
}

/// Renomeia `de` para `para` sem sobrescrever e só se `de` ainda for o objeto `esperado`. No Windows, confere e
/// renomeia pelo mesmo handle (SetFileInformationByHandle), então não há brecha entre conferir e mexer.
#[cfg(windows)]
fn mover_conferido(de: &Path, para: &Path, esperado: Option<Id>) -> io::Result<()> {
    use std::os::windows::{ffi::OsStrExt, io::AsRawHandle};
    use windows_sys::Win32::Storage::FileSystem::{FileRenameInfo, SetFileInformationByHandle, FILE_RENAME_INFO};
    let f = abrir_item(de, true)?;
    if esperado.is_some_and(|e| id_do_handle(&f).ok() != Some(e)) {
        return Err(io::Error::other("outro item ocupa este caminho"));
    }
    let nome: Vec<u16> = para.as_os_str().encode_wide().collect();
    let cabeca = std::mem::offset_of!(FILE_RENAME_INFO, FileName);
    let tamanho = cabeca + (nome.len() + 1) * 2;
    let mut buf = vec![0u64; tamanho.div_ceil(8)];
    let info = buf.as_mut_ptr().cast::<FILE_RENAME_INFO>();
    // SAFETY: `buf` zerado tem espaço alinhado para a estrutura e o nome com o zero final; zerado, ReplaceIfExists
    // fica falso e RootDirectory nulo.
    unsafe {
        (*info).FileNameLength = (nome.len() * 2) as u32;
        std::ptr::copy_nonoverlapping(nome.as_ptr(), std::ptr::addr_of_mut!((*info).FileName).cast::<u16>(), nome.len());
    }
    // SAFETY: handle aberto com acesso DELETE; o buffer vive até o fim da chamada.
    if unsafe { SetFileInformationByHandle(f.as_raw_handle() as _, FileRenameInfo, buf.as_ptr().cast(), tamanho as u32) } == 0 {
        return Err(io::Error::last_os_error());
    }
    Ok(())
}

/// Fora do Windows (testes), sem sobrescrever de forma atômica: arquivo por ligação (`hard_link` falha se o
/// destino existe) e pasta reservando o destino com `create_dir` antes de renomear por cima dele, vazio.
#[cfg(not(windows))]
fn mover_conferido(de: &Path, para: &Path, esperado: Option<Id>) -> io::Result<()> {
    if esperado.is_some_and(|e| id_de(de) != Some(e)) {
        return Err(io::Error::other("outro item ocupa este caminho"));
    }
    if fs::symlink_metadata(de)?.is_dir() {
        fs::create_dir(para)?;
        return fs::rename(de, para).inspect_err(|_| {
            let _ = fs::remove_dir(para);
        });
    }
    fs::hard_link(de, para)?;
    fs::remove_file(de)
}

fn erro_ao_mover(e: io::Error) -> String {
    match e.kind() {
        ErrorKind::AlreadyExists => "já existe um item com esse nome".into(),
        ErrorKind::Other if e.to_string().contains("outro item") => "o item mudou de lugar ou foi trocado, então o NordTool não vai mexer nele".into(),
        _ => "não deu para mover: em outro disco, copie e mande o original para a lixeira".into(),
    }
}

/// Move para o primeiro nome livre; quem decide se está livre é o próprio Windows, na hora de mover.
pub fn mover_para_livre(de: &Path, pasta: &Path, nome: &str, e_pasta: bool, esperado: Option<Id>) -> Result<PathBuf, String> {
    for c in candidatos(nome, e_pasta) {
        let alvo = pasta.join(c);
        match mover_conferido(de, &alvo, esperado) {
            Ok(()) => return Ok(alvo),
            Err(e) if e.kind() == ErrorKind::AlreadyExists => continue,
            Err(e) => return Err(erro_ao_mover(e)),
        }
    }
    Err("não achei um nome livre no destino".into())
}

/// Uma pasta ou um arquivo temporário criado por esta operação (nome oculto e único), com a identidade de quando
/// nasceu. Um arquivo vem com o handle aberto, para gravar nele mesmo e não num substituto.
pub struct Reserva {
    pub caminho: PathBuf,
    pub id: Id,
    pub arquivo: Option<fs::File>,
}

static SEQUENCIA: std::sync::atomic::AtomicU64 = std::sync::atomic::AtomicU64::new(0);

/// Cria, de forma atômica (`create_dir` ou `create_new`), um temporário oculto e único em `pasta`.
pub fn reservar_temporaria(pasta: &Path, e_pasta: bool) -> Result<Reserva, String> {
    let agora = std::time::SystemTime::now().duration_since(UNIX_EPOCH).map_or(0, |d| d.as_nanos());
    for _ in 0..100 {
        let n = SEQUENCIA.fetch_add(1, std::sync::atomic::Ordering::SeqCst);
        let caminho = pasta.join(format!(".nordtool-temp-{:x}-{agora:x}-{n}", std::process::id()));
        let criado = if e_pasta { fs::create_dir(&caminho).map(|_| None) } else { fs::OpenOptions::new().write(true).create_new(true).open(&caminho).map(Some) };
        match criado {
            Ok(arquivo) => {
                let id = arquivo.as_ref().map_or_else(|| id_de(&caminho), id_do_arquivo).ok_or("o Windows não deixou conferir o temporário")?;
                return Ok(Reserva { caminho, id, arquivo });
            }
            Err(e) if e.kind() == ErrorKind::AlreadyExists => continue,
            Err(_) => return Err("o Windows não deixou criar o item no destino".into()),
        }
    }
    Err("não deu para criar um temporário no destino".into())
}

fn id_do_arquivo(f: &fs::File) -> Option<Id> {
    #[cfg(windows)]
    return id_do_handle(f).ok();
    #[cfg(not(windows))]
    {
        use std::os::unix::fs::MetadataExt;
        let m = f.metadata().ok()?;
        Some(Id { volume: m.dev(), indice: m.ino() })
    }
}

/// Publica o temporário com o primeiro nome livre a partir de `nome`, sem sobrescrever e só se ainda for ele.
pub fn publicar(mut r: Reserva, pasta: &Path, nome: &str, e_pasta: bool) -> Result<PathBuf, String> {
    r.arquivo = None; // fecha o handle de gravação antes de renomear
    let feito = mover_para_livre(&r.caminho, pasta, nome, e_pasta, Some(r.id));
    if feito.is_err() {
        soltar(&r);
    }
    feito
}

/// Apaga o temporário, e só se ainda for o objeto que esta operação criou; um substituto fica como está.
pub fn soltar(r: &Reserva) {
    if id_de(&r.caminho) != Some(r.id) {
        return;
    }
    let _ = if fs::symlink_metadata(&r.caminho).is_ok_and(|m| m.is_dir()) { fs::remove_dir_all(&r.caminho) } else { fs::remove_file(&r.caminho) };
}

/// A identidade do item agora: o objeto raiz e um resumo (sha256) de cada item da árvore, com caminho relativo,
/// objeto, tamanho e data. Trocar qualquer item, mesmo por um igual de mesmo tamanho e data, muda a marca.
pub fn marca_de(p: &Path) -> Option<Marca> {
    use sha2::{Digest, Sha256};
    fn somar(raiz: &Path, p: &Path, h: &mut Sha256) -> io::Result<()> {
        let meta = fs::symlink_metadata(p)?;
        let id = id_de(p).ok_or_else(|| io::Error::other("sem identidade"))?;
        let quando = meta.modified()?.duration_since(UNIX_EPOCH).map_or(0, |d| d.as_nanos());
        let rel = p.strip_prefix(raiz).unwrap_or(p).to_string_lossy();
        h.update(format!("{rel}\0{}\0{}\0{}\0{quando}\0{}\n", id.volume, id.indice, meta.len(), meta.is_dir()).as_bytes());
        if meta.is_dir() {
            let mut filhos: Vec<PathBuf> = fs::read_dir(p)?.map(|e| e.map(|e| e.path())).collect::<io::Result<_>>()?;
            filhos.sort();
            for f in filhos {
                somar(raiz, &f, h)?;
            }
        }
        Ok(())
    }
    let mut h = Sha256::new();
    somar(p, p, &mut h).ok()?;
    Some(Marca { id: id_de(p)?, arvore: h.finalize().iter().map(|b| format!("{b:02x}")).collect() })
}

/// Recusa o desfazer se a ação é de antes da marca ou se o item não é mais o mesmo.
fn conferir_marca(item: &Path, marca: Option<&Marca>) -> Result<(), String> {
    match marca {
        None => Err("esta ação é de antes da conferência de segurança; desfaça pelo Windows se precisar".into()),
        Some(m) if marca_de(item).as_ref() != Some(m) => Err("o item mudou depois da ação, então o NordTool não vai mexer nele".into()),
        Some(_) => Ok(()),
    }
}

/// Copia para dentro do temporário: um arquivo é gravado pelo handle da reserva; numa pasta, cada subpasta nasce
/// com `create_dir` e cada arquivo com `create_new` dentro da pasta nova. Atalhos simbólicos ficam de fora.
fn copiar_para(de: &Path, para: &Path, reserva: Option<&mut fs::File>, raiz_criada: bool) -> io::Result<()> {
    let meta = fs::symlink_metadata(de)?;
    if !meta.is_dir() {
        let mut origem = fs::File::open(de)?;
        let mut novo;
        let destino = match reserva {
            Some(f) => f,
            None => {
                novo = fs::OpenOptions::new().write(true).create_new(true).open(para)?;
                &mut novo
            }
        };
        io::copy(&mut origem, destino)?;
        if let Ok(quando) = meta.modified() {
            let _ = destino.set_modified(quando);
        }
        return Ok(());
    }
    if !raiz_criada {
        fs::create_dir(para)?;
    }
    for e in fs::read_dir(de)? {
        let e = e?;
        if !e.file_type()?.is_symlink() {
            copiar_para(&e.path(), &para.join(e.file_name()), None, false)?;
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
    let e_pasta = fs::symlink_metadata(&origem).map_err(|_| "o item não existe mais".to_string())?.is_dir();
    let mut r = reservar_temporaria(&pasta, e_pasta)?;
    let temp = r.caminho.clone();
    if copiar_para(&origem, &temp, r.arquivo.as_mut(), true).is_err() {
        soltar(&r);
        return Err("o Windows não deixou copiar".into());
    }
    publicar(r, &pasta, &nome_de(&origem)?, e_pasta)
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
    let alvo = mover_para_livre(&origem, &pasta, &nome_de(&origem)?, origem.is_dir(), id_de(&origem))?;
    Ok((origem, alvo))
}

/// Troca o nome do item na mesma pasta; devolve (nome antigo, nome novo) em caminhos completos.
pub fn renomear(caminho: &str, novo: &str, pastas: &[PathBuf]) -> Result<(PathBuf, PathBuf), String> {
    let origem = conferir_item(caminho, pastas)?;
    let alvo = origem.parent().ok_or("item sem pasta")?.join(conferir_nome(novo)?);
    if alvo == origem {
        return Err("o nome é o mesmo".into());
    }
    mover_conferido(&origem, &alvo, id_de(&origem)).map_err(erro_ao_mover)?;
    Ok((origem, alvo))
}

/// Só a identidade do objeto, para mover e renomear: o conteúdo pode ter mudado, mas é o mesmo item que volta.
pub fn marca_raiz(p: &Path) -> Option<Marca> {
    Some(Marca { id: id_de(p)?, arvore: String::new() })
}

/// Desfaz um mover ou renomear: volta `para` ao lugar `de` só se ainda for o mesmo objeto (conferido e movido
/// pelo mesmo handle), `de` continua livre e dentro das pastas da pessoa.
pub fn desfazer_mover(de: &str, para: &str, marca: Option<&Marca>, pastas: &[PathBuf]) -> Result<(), String> {
    let m = marca.ok_or("esta ação é de antes da conferência de segurança; desfaça pelo Windows se precisar")?;
    let atual = conferir_item(para, pastas)?;
    let antigo = PathBuf::from(de);
    let pai = antigo.parent().ok_or("caminho antigo sem pasta")?;
    conferir_pasta(&pai.to_string_lossy(), pastas)?;
    mover_conferido(&atual, &antigo, Some(m.id)).map_err(erro_ao_mover)
}

/// Desfaz uma cópia mandando-a para a lixeira (nada é apagado de vez), só se a árvore inteira for a mesma. Confere
/// de novo o objeto logo antes de chamar a lixeira; o nome fica o mesmo, para a pessoa restaurar pela Lixeira do
/// Windows com o nome que conhece.
pub fn desfazer_copia(caminho: &str, marca: Option<&Marca>, pastas: &[PathBuf]) -> Result<(), String> {
    let item = conferir_item(caminho, pastas)?;
    conferir_marca(&item, marca)?;
    if id_de(&item) != marca.map(|m| m.id) {
        return Err("o item mudou depois da ação, então o NordTool não vai mexer nele".into());
    }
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
        (format!("Moveu {} no explorador", nome_de(&para).unwrap_or_default()), Some(Desfazer::Mover { marca: marca_raiz(&para), de: texto(&de), para: texto(&para) }))
    })
    .await
}

/// Renomeia um item (permissão `arq.escrever`); desfazer volta o nome antigo.
#[tauri::command]
pub async fn explorador_renomear(app: AppHandle, caminho: String, nome: String) -> Result<Entrada, String> {
    agir(&app, MODULO, "arq.escrever", move |p| renomear(&caminho, &nome, p), |(de, para)| {
        let resumo = format!("Renomeou {} para {}", nome_de(&de).unwrap_or_default(), nome_de(&para).unwrap_or_default());
        (resumo, Some(Desfazer::Mover { marca: marca_raiz(&para), de: texto(&de), para: texto(&para) }))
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
        let marca = marca_raiz(&para);
        assert!(desfazer_mover(&s(&de), &s(&para), None, &pastas).is_err(), "sem marca não desfaz");
        desfazer_mover(&s(&de), &s(&para), marca.as_ref(), &pastas).unwrap();
        assert!(planta.is_file());

        let (de, para) = mover(&s(&planta), &s(&r.join("Destino")), &pastas).unwrap();
        assert_eq!(para, r.join("Destino").join("planta.dwg"));
        assert!(mover(&s(&para), &s(&r.join("Destino")), &pastas).is_err(), "já está nessa pasta");
        let marca = marca_raiz(&para);
        fs::rename(&para, r.join("guardado.dwg")).unwrap();
        fs::write(&para, b"x").unwrap();
        assert!(desfazer_mover(&s(&de), &s(&para), marca.as_ref(), &pastas).unwrap_err().contains("trocado"), "outro objeto: não desfaz");
        assert!(para.is_file() && !planta.exists());
        desfazer_mover(&s(&de), &s(&para), marca_raiz(&para).as_ref(), &pastas).unwrap();
        assert!(planta.is_file() && !para.exists());
        let _ = fs::remove_dir_all(&r);
    }

    #[test]
    fn temporario_publica_sem_sobrescrever_e_nao_mexe_em_substituto() {
        let r = raiz("reserva");
        let obras = r.join("Obras");
        fs::write(obras.join("planta (2).dwg"), b"de outra pessoa").unwrap();
        let t = reservar_temporaria(&obras, false).unwrap();
        assert!(nome_de(&t.caminho).unwrap().starts_with(".nordtool-temp-"), "oculto na listagem");
        let publicado = publicar(t, &obras, "planta.dwg", false).unwrap();
        assert_eq!(publicado, obras.join("planta (3).dwg"));
        assert_eq!(fs::read(obras.join("planta (2).dwg")).unwrap(), b"de outra pessoa", "o que existia fica igual");

        // Corrida: depois da reserva, outro processo troca o temporário por um arquivo dele no mesmo caminho.
        let t = reservar_temporaria(&obras, false).unwrap();
        fs::rename(&t.caminho, obras.join("guardado")).unwrap(); // o original continua vivo, sem reaproveitar o número
        fs::write(&t.caminho, b"substituto").unwrap();
        soltar(&t);
        assert_eq!(fs::read(&t.caminho).unwrap(), b"substituto", "a limpeza não apaga o substituto");
        let caminho = t.caminho.clone();
        assert!(publicar(t, &obras, "outra.dwg", false).is_err(), "não publica o substituto");
        assert!(caminho.is_file() && !obras.join("outra.dwg").exists());

        let p = reservar_temporaria(&obras, true).unwrap();
        let pasta = publicar(p, &obras, "Next", true).unwrap();
        assert_eq!(pasta, obras.join("Next (2)"));
        let _ = fs::remove_dir_all(&r);
    }

    #[test]
    fn marca_pega_troca_por_item_igual_de_mesmo_tamanho_e_data() {
        let r = raiz("marca");
        let obras = r.join("Obras");
        let planta = obras.join("planta.dwg");
        let quando = fs::metadata(&planta).unwrap().modified().unwrap();
        let antes = marca_de(&obras).unwrap();
        assert_eq!(antes, marca_de(&obras).unwrap(), "estável sem mudança");
        fs::rename(&planta, r.join("guardado.dwg")).unwrap();
        fs::write(&planta, b"x").unwrap();
        fs::File::options().write(true).open(&planta).unwrap().set_modified(quando).unwrap();
        assert_ne!(marca_de(&obras).unwrap(), antes, "mesmo nome, tamanho e data, outro objeto");
        assert!(conferir_marca(&obras, Some(&antes)).unwrap_err().contains("mudou"));
        assert!(desfazer_copia(&s(&obras), Some(&antes), &[r.clone()]).unwrap_err().contains("mudou"));
        assert!(obras.join("Next").is_dir() && planta.is_file(), "a recusa não mexeu em nada");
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
    fn nao_mexe_na_raiz_nem_fora_dela() {
        let r = raiz("limites");
        let pastas = [r.join("Obras")];
        assert!(conferir_item(&s(&r.join("Obras")), &pastas).is_err(), "raiz");
        assert!(conferir_item(&s(&r.join("Destino")), &pastas).is_err(), "fora");
        assert!(mover(&s(&r.join("Obras").join("planta.dwg")), &s(&r.join("Destino")), &pastas).is_err());
        let planta = r.join("Obras").join("planta.dwg");
        assert!(desfazer_mover(&s(&r.join("Destino").join("x.dwg")), &s(&planta), marca_raiz(&planta).as_ref(), &pastas).is_err());
        let _ = fs::remove_dir_all(&r);
    }
}
