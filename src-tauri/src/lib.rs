use std::path::PathBuf;

use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Emitter, Manager, WindowEvent,
};

const TRAY_ID: &str = "main";

fn labels(locale: &str) -> (&'static str, &'static str) {
    if locale == "en" {
        ("Show / Hide", "Quit")
    } else {
        ("显示 / 隐藏", "退出")
    }
}

fn toggle_window(app: &AppHandle) {
    let Some(window) = app.get_webview_window("main") else {
        return;
    };
    let shown = window.is_visible().unwrap_or(false) && window.is_focused().unwrap_or(false);
    if shown {
        let _ = window.hide();
    } else {
        let _ = window.show();
        let _ = window.set_focus();
    }
}

// 退出前先问一句：把窗口亮出来交给前端的确认框，确认后才真退
fn ask_exit(app: &AppHandle) {
    let Some(window) = app.get_webview_window("main") else {
        return;
    };
    let _ = window.show();
    let _ = window.unminimize();
    let _ = window.set_focus();
    let _ = window.emit("exit-requested", ());
}

fn build_menu(app: &AppHandle, locale: &str) -> tauri::Result<Menu<tauri::Wry>> {
    let (toggle_label, quit_label) = labels(locale);
    let toggle = MenuItem::with_id(app, "toggle", toggle_label, true, None::<&str>)?;
    let quit = MenuItem::with_id(app, "quit", quit_label, true, None::<&str>)?;
    Menu::with_items(app, &[&toggle, &quit])
}

fn apply_menu(app: &AppHandle, locale: &str) -> tauri::Result<()> {
    let menu = build_menu(app, locale)?;
    if let Some(tray) = app.tray_by_id(TRAY_ID) {
        tray.set_menu(Some(menu))?;
    }
    Ok(())
}

#[tauri::command]
fn set_tray_locale(app: AppHandle, locale: String) -> Result<(), String> {
    apply_menu(&app, &locale).map_err(|err| err.to_string())
}

fn resolve_store_path(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app.path().app_config_dir().map_err(|err| err.to_string())?;
    Ok(dir.join("store.json"))
}

#[tauri::command]
fn read_store(app: AppHandle) -> Result<Option<String>, String> {
    match std::fs::read_to_string(resolve_store_path(&app)?) {
        Ok(text) => Ok(Some(text)),
        Err(err) if err.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(err) => Err(err.to_string()),
    }
}

#[tauri::command]
fn write_store(app: AppHandle, data: String) -> Result<(), String> {
    let path = resolve_store_path(&app)?;
    if let Some(dir) = path.parent() {
        std::fs::create_dir_all(dir).map_err(|err| err.to_string())?;
    }
    // 先写临时文件再改名，中途失败不会留下半截 JSON 把数据弄丢
    let tmp = path.with_extension("json.tmp");
    std::fs::write(&tmp, data.as_bytes()).map_err(|err| err.to_string())?;
    std::fs::rename(&tmp, &path).map_err(|err| err.to_string())
}

#[tauri::command]
fn quit_app(app: AppHandle) {
    app.exit(0);
}

#[tauri::command]
fn store_path(app: AppHandle) -> Result<String, String> {
    Ok(resolve_store_path(&app)?.display().to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            set_tray_locale,
            read_store,
            write_store,
            store_path,
            quit_app
        ])
        .setup(|app| {
            let handle = app.handle();
            let menu = build_menu(handle, "zh-CN")?;

            // 左键切换显隐，右键出菜单：不靠菜单也能一键收回/唤出
            TrayIconBuilder::with_id(TRAY_ID)
                .icon(app.default_window_icon().expect("missing window icon").clone())
                .tooltip("Horiquest")
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "toggle" => toggle_window(app),
                    "quit" => ask_exit(app),
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        toggle_window(tray.app_handle());
                    }
                })
                .build(app)?;

            Ok(())
        })
        .on_window_event(|window, event| {
            // 关闭按钮只收进托盘，退出走托盘菜单
            if let WindowEvent::CloseRequested { api, .. } = event {
                api.prevent_close();
                let _ = window.hide();
            }
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
