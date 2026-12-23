use serde::Serialize;
use sha2::{Digest, Sha256};
use std::fs::{self, File, OpenOptions};
use std::io::{self, Write};
use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};
use tempfile::NamedTempFile;

const MAX_ARCHIVES: usize = 12;
const PERIOD_MS: u64 = 15 * 60 * 1000;
const PREVIOUS: &str = "Previous.slideactor-backup";
const SUFFIX: &str = ".slideactor-backup";

#[derive(Serialize, Debug)]
pub struct Snapshot {
    pub raw: Option<String>,
    pub revision: Option<String>,
}

#[derive(Debug)]
pub struct Store(pub PathBuf);

pub fn atomic_write(path: &Path, data: &[u8]) -> io::Result<()> {
    let dir = path.parent().ok_or(io::ErrorKind::InvalidInput)?;
    let mut temp = NamedTempFile::new_in(dir)?;
    temp.write_all(data)?;
    temp.as_file().sync_all()?;
    temp.persist(path)?;
    Ok(())
}

fn revision(bytes: &[u8]) -> String {
    format!("{:x}", Sha256::digest(bytes))
}

fn io_failed(_: io::Error) -> &'static str {
    "failed"
}

fn now_ms() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).unwrap_or_default().as_millis() as u64
}

impl Store {
    pub fn system() -> io::Result<Self> {
        let mac = cfg!(target_os = "macos");
        let root = std::env::var_os(if mac { "HOME" } else { "LOCALAPPDATA" })
            .map(PathBuf::from)
            .filter(|p| p.is_absolute())
            .ok_or(io::ErrorKind::NotFound)?;
        Ok(Self::for_user(root, mac))
    }

    fn for_user(root: PathBuf, mac: bool) -> Self {
        let base = if mac { root.join("Library").join("Application Support") } else { root };
        Self(base.join("SlideActor").join("Library"))
    }

    fn primary(&self) -> PathBuf {
        self.0.join("library.json")
    }

    fn backups(&self) -> PathBuf {
        self.0.join("Backups")
    }

    fn read(&self) -> io::Result<Option<Vec<u8>>> {
        match fs::read(self.primary()) {
            Ok(bytes) => Ok(Some(bytes)),
            Err(e) if e.kind() == io::ErrorKind::NotFound => Ok(None),
            Err(e) => Err(e),
        }
    }

    pub fn load(&self) -> io::Result<Snapshot> {
        let bytes = self.read()?;
        Ok(Snapshot {
            revision: bytes.as_deref().map(revision),
            // Invalid UTF-8 must enter recovery, never initialize an empty library.
            raw: bytes.map(|b| String::from_utf8(b).unwrap_or_default()),
        })
    }

    fn archives(&self) -> io::Result<Vec<u64>> {
        let mut times = vec![];
        let entries = match fs::read_dir(self.backups()) {
            Ok(entries) => entries,
            Err(e) if e.kind() == io::ErrorKind::NotFound => return Ok(times),
            Err(e) => return Err(e),
        };
        for entry in entries {
            let entry = entry?;
            if !entry.file_type()?.is_file() {continue}
            let name = entry.file_name();
            let Some(stem) = name.to_str().and_then(|s| s.strip_suffix(SUFFIX)) else {continue};
            if let Ok(n) = stem.parse::<u64>() {
                if n.to_string() == stem {times.push(n)}
            }
        }
        times.sort_unstable_by(|a,b| b.cmp(a));
        Ok(times)
    }

    // The webview can only read generated backup names, never an arbitrary path.
    pub fn backup_names(&self) -> io::Result<Vec<String>> {
        let mut names = vec![PREVIOUS.to_string()];
        names.extend(self.archives()?.into_iter().map(|n| format!("{n}{SUFFIX}")));
        Ok(names)
    }

    pub fn backup(&self, name: &str) -> io::Result<String> {
        if !self.backup_names()?.iter().any(|s| s == name) {
            return Err(io::ErrorKind::InvalidInput.into());
        }
        fs::read_to_string(self.backups().join(name))
    }

    fn rotate(&self, old: &[u8], now: u64) -> io::Result<()> {
        let dir = self.backups();
        fs::create_dir_all(&dir)?;
        let mut archives = self.archives()?;
        if archives.first().is_none_or(|last| now.saturating_sub(*last) >= PERIOD_MS) {
            atomic_write(&dir.join(format!("{now}{SUFFIX}")), old)?;
            archives.insert(0,now);
        }
        atomic_write(&dir.join(PREVIOUS),old)?;
        for n in archives.into_iter().skip(MAX_ARCHIVES) {
            fs::remove_file(dir.join(format!("{n}{SUFFIX}")))?;
        }
        Ok(())
    }

    fn lock(&self) -> io::Result<File> {
        fs::create_dir_all(&self.0)?;
        let file = OpenOptions::new().read(true).write(true).create(true).truncate(false)
            .open(self.0.join("library.lock"))?;
        file.lock()?;
        Ok(file)
    }

    // Serialize the compare, backup and replacement across application instances.
    // Full document/schema checks run in the shared editor before opening and saving.
    pub fn save(&self, raw: &str, expected: Option<&str>, recovery: bool) -> Result<String,&'static str> {
        let data:serde_json::Value = serde_json::from_str(raw).map_err(|_|"failed")?;
        let workspace=&data["workspace"];
        let scripts=workspace["scripts"].as_array().ok_or("failed")?;
        if data["format"]!="SlideActor Library" || data["version"]!=1 ||
            (scripts.is_empty() && (workspace["slot"]!=0 ||
                workspace["shelf"]["entries"].as_array().is_none_or(|entries| !entries.is_empty()) ||
                !workspace["library"].is_array())) {
            return Err("failed")
        }
        let _guard = self.lock().map_err(io_failed)?;
        let old = self.read().map_err(io_failed)?;
        if old.as_deref().map(revision).as_deref()!=expected {
            return Err("conflict")
        }
        if let Some(bytes) = old {
            if bytes==raw.as_bytes(){return Ok(revision(&bytes))}
            if recovery {
                let dir=self.0.join("Recovery");
                fs::create_dir_all(&dir).map_err(io_failed)?;
                atomic_write(&dir.join(format!("original-{}.json",revision(&bytes))),&bytes).map_err(io_failed)?;
            } else {
                self.rotate(&bytes,now_ms()).map_err(io_failed)?;
            }
        }
        atomic_write(&self.primary(),raw.as_bytes()).map_err(io_failed)?;
        Ok(revision(raw.as_bytes()))
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use tempfile::tempdir;
    #[test]
    fn platform_libraries_are_outside_the_executable_directory() {
        let home = tempdir().unwrap();
        let root = home.path().to_path_buf();
        assert_eq!(Store::for_user(root.clone(), false).primary(), root.join("SlideActor/Library/library.json"));
        assert_eq!(Store::for_user(root.clone(), true).primary(), root.join("Library/Application Support/SlideActor/Library/library.json"));
    }
    fn sample(value:u8)->String{
        serde_json::json!({"format":"SlideActor Library","version":1,"workspace":{"scripts":[{"title":"中英","v":value}]}}).to_string()
    }
    #[test]
    fn accepts_an_empty_shelf_but_not_a_missing_or_inconsistent_library(){
        let dir=tempdir().unwrap();
        let store=Store(dir.path().to_path_buf());
        let mut data=serde_json::json!({"format":"SlideActor Library","version":1,
            "workspace":{"scripts":[],"slot":0,"library":[],"shelf":{"layout":"covers","entries":[]}}});
        let saved=data.to_string();
        let rev=store.save(&saved,None,false).unwrap();
        data["workspace"]["slot"]=1.into();
        assert_eq!(store.save(&data.to_string(),Some(&rev),false),Err("failed"));
        data["workspace"]["slot"]=0.into();
        data["workspace"]["shelf"]=serde_json::Value::Null;
        assert_eq!(store.save(&data.to_string(),Some(&rev),false),Err("failed"));
        assert_eq!(store.load().unwrap().raw.unwrap(),saved);
    }
    #[test]
    fn previous_is_preserved_and_a_stale_window_cannot_overwrite(){
        let dir=tempdir().unwrap();
        let store=Store(dir.path().join("Library"));
        assert!(store.load().unwrap().raw.is_none());
        let rev=store.save(&sample(1),None,false).unwrap();
        store.save(&sample(2),Some(&rev),false).unwrap();
        assert_eq!(store.save(&sample(3),Some(&rev),false),Err("conflict"));
        assert_eq!(store.load().unwrap().raw.unwrap(),sample(2));
        assert_eq!(store.backup(PREVIOUS).unwrap(),sample(1));
        assert!(store.backup("../library.json").is_err());
    }
    #[test]
    fn unreadable_source_is_archived_without_replacing_last_good_backup(){
        let dir=tempdir().unwrap();
        let store=Store(dir.path().to_path_buf());
        let rev=store.save(&sample(1),None,false).unwrap();
        store.save(&sample(2),Some(&rev),false).unwrap();
        fs::write(store.primary(),[255,1]).unwrap();
        let data=store.load().unwrap();
        assert_eq!(data.raw.unwrap(),"");
        store.save(&sample(1),data.revision.as_deref(),true).unwrap();
        assert_eq!(store.backup(PREVIOUS).unwrap(),sample(1));
        let source=fs::read_dir(dir.path().join("Recovery")).unwrap().next().unwrap().unwrap().path();
        assert_eq!(fs::read(source).unwrap(),[255,1]);
    }
    #[test]
    fn backup_failure_cancels_the_write_and_bad_input_cannot_clobber_the_library(){
        let dir=tempdir().unwrap();
        let store=Store(dir.path().to_path_buf());
        let rev=store.save(&sample(1),None,false).unwrap();
        fs::write(store.backups(),"occupied").unwrap();
        assert_eq!(store.save(&sample(2),Some(&rev),false),Err("failed"));
        assert_eq!(store.save("{}",Some(&rev),false),Err("failed"));
        assert_eq!(store.load().unwrap().raw.unwrap(),sample(1));
    }
    #[test]
    fn keeps_twelve_time_spaced_snapshots_and_the_immediate_previous(){
        let dir=tempdir().unwrap();
        let store=Store(dir.path().to_path_buf());
        for i in 0..30 {
            store.rotate(sample(i).as_bytes(),i as u64*PERIOD_MS).unwrap();
        }
        store.rotate(b"latest",29*PERIOD_MS+1).unwrap();
        assert_eq!(store.archives().unwrap().len(),12);
        assert_eq!(store.backup(PREVIOUS).unwrap(),"latest");
        assert_eq!(store.archives().unwrap()[0],29*PERIOD_MS);
    }
}
