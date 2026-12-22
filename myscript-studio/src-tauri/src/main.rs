#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod store;

use std::sync::atomic::{AtomicBool, Ordering};
use tauri::{Manager, WebviewWindow, WebviewWindowBuilder};
use store::{Snapshot,Store};

static READY: AtomicBool = AtomicBool::new(false);

fn library() -> Result<Store, &'static str> {
    Store::system().map_err(|_| "failed")
}

#[tauri::command]
async fn load_library() -> Result<Snapshot, &'static str> {
    library()?.load().map_err(|_| "failed")
}

#[tauri::command]
async fn save_library(raw: String, revision: Option<String>, recovery: bool) -> Result<String, &'static str> {
    library()?.save(&raw, revision.as_deref(), recovery)
}

#[tauri::command]
async fn backup_names() -> Result<Vec<String>, &'static str> {
    library()?.backup_names().map_err(|_| "failed")
}

#[tauri::command]
async fn read_backup(name: String) -> Result<String, &'static str> {
    library()?.backup(&name).map_err(|_| "failed")
}

#[tauri::command]
async fn reveal_library() -> Result<(), &'static str> {
    let dir=library()?.0;
    std::fs::create_dir_all(&dir).map_err(|_| "failed")?;
    let opener = if cfg!(target_os = "macos") {
        std::path::PathBuf::from("/usr/bin/open")
    } else {
        std::env::var_os("WINDIR").map(std::path::PathBuf::from)
            .filter(|p|p.is_absolute()).ok_or("failed")?.join("explorer.exe")
    };
    std::process::Command::new(opener).arg(dir)
        .spawn().map(|_|()).map_err(|_|"failed")
}

// Only a native save dialog can supply the destination. The frontend may
// propose a filename, never a directory or executable file type.
#[tauri::command]
async fn export_file(window: WebviewWindow, name:String, body:String) -> Result<bool,&'static str>{
    let ext=name.rsplit_once('.').map(|(_,e)|e).ok_or("failed")?;
    if !matches!(ext,"slideactor"|"slideactor-backup"|"txt"|"json")
        || name.contains(['/', '\\', ':', '\0']) {
        return Err("failed")
    }
    let file=rfd::AsyncFileDialog::new().set_parent(&window).set_title("SlideActor")
        .add_filter("SlideActor", &[ext]).set_file_name(&name).save_file().await;
    let Some(file)=file else {return Ok(false)};
    let path=file.path();
    let parent=path.parent().ok_or("failed")?.canonicalize().map_err(|_|"failed")?;
    if !path.extension().is_some_and(|e| e.eq_ignore_ascii_case(ext))
        || Store::system().and_then(|store|store.0.canonicalize()).is_ok_and(|root|parent.starts_with(root)) {
        return Err("failed")
    }
    store::atomic_write(path,body.as_bytes()).map_err(|_|"failed")?;
    Ok(true)
}

#[tauri::command]
fn ready(){
    READY.store(true, Ordering::Release);
}

#[tauri::command]
async fn finish_close(window:WebviewWindow, saved:bool, chinese:bool) -> Result<(), &'static str> {
    if !saved {
        let question=if chinese {"仍有改动未保存。确认关闭并放弃这些改动吗？"}else{"Some changes could not be saved. Close and discard these changes?"};
        let choice=rfd::AsyncMessageDialog::new().set_parent(&window).set_title("SlideActor")
            .set_description(question).set_level(rfd::MessageLevel::Warning)
            .set_buttons(rfd::MessageButtons::YesNo).show().await;
        if choice!=rfd::MessageDialogResult::Yes {return Ok(())}
    }
    READY.store(false, Ordering::Release);
    if window.destroy().is_err() {
        READY.store(true, Ordering::Release);
        return Err("failed");
    }
    #[cfg(target_os = "macos")]
    window.app_handle().exit(0);
    Ok(())
}

fn trusted_editor(url: &tauri::Url, mac: bool) -> bool {
    if url.port().is_some() || !url.username().is_empty() || url.password().is_some() {
        return false;
    }
    if mac {
        url.scheme() == "tauri" && url.host_str() == Some("localhost")
    } else {
        matches!(url.scheme(), "https" | "http") && url.host_str() == Some("tauri.localhost")
    }
}

fn request_save(app: &tauri::AppHandle) -> bool {
    READY.load(Ordering::Acquire) && app.get_webview_window("main").is_some_and(|main| {
        main.eval("window.dispatchEvent(new Event('slideactor-close'))").is_ok()
    })
}

fn main() {
    let app = tauri::Builder::default()
        .setup(|app|{
            let window=WebviewWindowBuilder::from_config(app, &app.config().app.windows[0])?
                .on_navigation(|url| trusted_editor(url, cfg!(target_os = "macos")))
                .on_new_window(|_,_|tauri::webview::NewWindowResponse::Deny)
                .build()?;
            window.set_title("SlideActor")?;
            Ok(())
        })
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::CloseRequested{api,..}=event{
                if request_save(window.app_handle()) {
                    api.prevent_close();
                }
            }
        })
        .invoke_handler(tauri::generate_handler![
            load_library,save_library,backup_names,read_backup,reveal_library,export_file,ready,finish_close
        ]).build(tauri::generate_context!());
    match app {
      Ok(app) => app.run(|handle, event| {
        // macOS Cmd+Q can request exit without closing the window first.
        if let tauri::RunEvent::ExitRequested { api, .. } = event {
            if cfg!(target_os = "macos") && request_save(handle) {
                api.prevent_exit();
            }
        }
      }),
      Err(error) => {
        let hint = if cfg!(target_os = "macos") {
            "SlideActor could not start on this Mac.\n无法在这台 Mac 上启动。"
        } else {
            "SlideActor could not start. Check Microsoft Edge WebView2 Runtime.\n无法启动，请检查 WebView2 运行时。"
        };
        rfd::MessageDialog::new().set_level(rfd::MessageLevel::Error)
            .set_title("SlideActor")
            .set_description(format!("{hint}\n\n{error}"))
            .show();
      }
    }
}

#[test]
fn editor_navigation_stays_on_the_local_application_origin() {
    let allowed = |s: &str, mac| trusted_editor(&tauri::Url::parse(s).unwrap(), mac);
    assert!(allowed("tauri://localhost/", true));
    assert!(allowed("http://tauri.localhost/", false));
    assert!(!allowed("http://tauri.localhost/", true));
    assert!(!allowed("tauri://localhost/", false));
    for url in ["https://localhost/", "tauri://localhost:3000/", "https://tauri.localhost.example/", "file:///tmp/index.html"] {
        assert!(!allowed(url, true) && !allowed(url, false));
    }
}
