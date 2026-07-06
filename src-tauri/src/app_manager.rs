use std::os::windows::process::CommandExt;
use std::path::Path;
use std::process::Command;
const CREATE_NO_WINDOW: u32 = 0x08000000;
use winreg::enums::*;
use winreg::RegKey;

fn find_version_in_registry(key_path: &str, hkey: winreg::HKEY, app_name: &str) -> Option<String> {
    let root = RegKey::predef(hkey);
    if let Ok(key) = root.open_subkey(key_path) {
        for subkey_name in key.enum_keys().filter_map(|k| k.ok()) {
            if let Ok(subkey) = key.open_subkey(&subkey_name) {
                let display_name: String = subkey.get_value("DisplayName").unwrap_or_default();
                if display_name == app_name || display_name.contains(app_name) {
                    let version: String = subkey.get_value("DisplayVersion").unwrap_or_default();
                    if !version.is_empty() {
                        let v = if version.starts_with('v') {
                            version.clone()
                        } else {
                            format!("v{}", version)
                        };
                        return Some(v);
                    }
                }
            }
        }
    }
    None
}

fn find_uninstall_string_in_registry(
    key_path: &str,
    hkey: winreg::HKEY,
    app_name: &str,
) -> Option<String> {
    let root = RegKey::predef(hkey);
    if let Ok(key) = root.open_subkey(key_path) {
        for subkey_name in key.enum_keys().filter_map(|k| k.ok()) {
            if let Ok(subkey) = key.open_subkey(&subkey_name) {
                let display_name: String = subkey.get_value("DisplayName").unwrap_or_default();
                if display_name == app_name || display_name.contains(app_name) {
                    let uninstall: String = subkey.get_value("UninstallString").unwrap_or_default();
                    if !uninstall.is_empty() {
                        return Some(uninstall);
                    }
                }
            }
        }
    }
    None
}

#[tauri::command]
pub async fn get_app_version(app_id: String, app_name: String) -> Option<String> {
    // Run registry + filesystem checks on a blocking thread to avoid freezing the async runtime
    tokio::task::spawn_blocking(move || {
        // 1. Check HKCU
        if let Some(v) = find_version_in_registry(
            "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall",
            HKEY_CURRENT_USER,
            &app_name,
        ) {
            return Some(v);
        }
        // 2. Check HKLM
        if let Some(v) = find_version_in_registry(
            "SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall",
            HKEY_LOCAL_MACHINE,
            &app_name,
        ) {
            return Some(v);
        }
        // 3. Check HKLM WOW6432Node
        if let Some(v) = find_version_in_registry(
            "SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall",
            HKEY_LOCAL_MACHINE,
            &app_name,
        ) {
            return Some(v);
        }

        // Fallback: check if executable exists
        let program_files =
            std::env::var("ProgramW6432").unwrap_or_else(|_| "C:\\Program Files".to_string());
        let path1 = format!("{}\\{}\\{}.exe", program_files, app_name, app_id);
        if Path::new(&path1).exists() {
            return Some("v0.1.0".to_string());
        }

        let program_files_x86 = std::env::var("ProgramFiles(x86)")
            .unwrap_or_else(|_| "C:\\Program Files (x86)".to_string());
        let path2 = format!("{}\\{}\\{}.exe", program_files_x86, app_name, app_id);
        if Path::new(&path2).exists() {
            return Some("v0.1.0".to_string());
        }

        let local_app_data = std::env::var("LOCALAPPDATA").unwrap_or_else(|_| "C:\\".to_string());
        let path3 = format!("{}\\{}\\{}.exe", local_app_data, app_id, app_id);
        if Path::new(&path3).exists() {
            return Some("v0.1.0".to_string());
        }

        None
    })
    .await
    .unwrap_or(None)
}

#[tauri::command]
pub fn launch_app(app_id: String, app_name: String) -> Result<(), String> {
    let program_files =
        std::env::var("ProgramW6432").unwrap_or_else(|_| "C:\\Program Files".to_string());
    let path = format!("{}\\{}\\{}.exe", program_files, app_name, app_id);

    if Path::new(&path).exists() {
        Command::new(path).spawn().map_err(|e| e.to_string())?;
        return Ok(());
    }

    let program_files_x86 = std::env::var("ProgramFiles(x86)")
        .unwrap_or_else(|_| "C:\\Program Files (x86)".to_string());
    let path2 = format!("{}\\{}\\{}.exe", program_files_x86, app_name, app_id);
    if Path::new(&path2).exists() {
        Command::new(path2).spawn().map_err(|e| e.to_string())?;
        return Ok(());
    }

    let local_app_data = std::env::var("LOCALAPPDATA").unwrap_or_else(|_| "C:\\".to_string());
    let path3 = format!("{}\\{}\\{}.exe", local_app_data, app_id, app_id);
    if Path::new(&path3).exists() {
        Command::new(path3).spawn().map_err(|e| e.to_string())?;
        return Ok(());
    }

    Err(format!("Executable for {} not found", app_name))
}

#[tauri::command]
pub async fn install_app(app_id: String, url: String) -> Result<(), String> {
    let temp_dir = std::env::temp_dir();
    let msi_name = format!("{}-installer.msi", app_id);
    let msi_path = temp_dir.join(msi_name);

    let ps_command = format!(
        "Invoke-WebRequest -Uri '{}' -OutFile '{}'; Start-Process msiexec.exe -ArgumentList '/i', '{}', '/passive' -Wait",
        url, msi_path.display(), msi_path.display()
    );

    let output = Command::new("powershell")
        .creation_flags(CREATE_NO_WINDOW)
        .args(["-NoProfile", "-NonInteractive", "-Command", &ps_command])
        .output()
        .map_err(|e| e.to_string())?;

    if !output.status.success() {
        let err = String::from_utf8_lossy(&output.stderr);
        return Err(format!("Install failed: {}", err));
    }

    Ok(())
}

#[tauri::command]
pub async fn is_app_running(app_id: String) -> bool {
    let exe_name = format!("{}.exe", app_id);
    let filter = format!("imagename eq {}", exe_name);

    // Run tasklist on a blocking thread so it doesn't freeze the async runtime
    tokio::task::spawn_blocking(move || {
        if let Ok(output) = Command::new("tasklist")
            .creation_flags(CREATE_NO_WINDOW)
            .args(["/fi", &filter])
            .output()
        {
            let stdout = String::from_utf8_lossy(&output.stdout);
            return stdout.contains(&exe_name);
        }
        false
    })
    .await
    .unwrap_or(false)
}

#[tauri::command]
pub fn uninstall_app(app_name: String) -> Result<(), String> {
    let mut uninstall_string = None;

    if let Some(s) = find_uninstall_string_in_registry(
        "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall",
        HKEY_CURRENT_USER,
        &app_name,
    ) {
        uninstall_string = Some(s);
    } else if let Some(s) = find_uninstall_string_in_registry(
        "SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall",
        HKEY_LOCAL_MACHINE,
        &app_name,
    ) {
        uninstall_string = Some(s);
    } else if let Some(s) = find_uninstall_string_in_registry(
        "SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall",
        HKEY_LOCAL_MACHINE,
        &app_name,
    ) {
        uninstall_string = Some(s);
    }

    if let Some(cmd_str) = uninstall_string {
        Command::new("cmd")
            .creation_flags(CREATE_NO_WINDOW)
            .args(["/C", &cmd_str])
            .spawn()
            .map_err(|e| e.to_string())?;
        return Ok(());
    }

    Err(format!("Uninstaller for {} not found", app_name))
}

#[tauri::command]
pub fn open_app_folder(app_id: String, app_name: String) -> Result<(), String> {
    let mut exe_path = None;

    let program_files =
        std::env::var("ProgramW6432").unwrap_or_else(|_| "C:\\Program Files".to_string());
    let path1 = format!("{}\\{}\\{}.exe", program_files, app_name, app_id);
    if Path::new(&path1).exists() {
        exe_path = Some(path1);
    }

    if exe_path.is_none() {
        let program_files_x86 = std::env::var("ProgramFiles(x86)")
            .unwrap_or_else(|_| "C:\\Program Files (x86)".to_string());
        let path2 = format!("{}\\{}\\{}.exe", program_files_x86, app_name, app_id);
        if Path::new(&path2).exists() {
            exe_path = Some(path2);
        }
    }

    if exe_path.is_none() {
        let local_app_data = std::env::var("LOCALAPPDATA").unwrap_or_else(|_| "C:\\".to_string());
        let path3 = format!("{}\\{}\\{}.exe", local_app_data, app_id, app_id);
        if Path::new(&path3).exists() {
            exe_path = Some(path3);
        }
    }

    if let Some(path) = exe_path {
        Command::new("explorer")
            .args(["/select,", &path])
            .spawn()
            .map_err(|e| e.to_string())?;
        return Ok(());
    }

    Err(format!("Executable for {} not found", app_name))
}

/// Fetch GitHub releases via reqwest (system network stack, bypasses WebView2)
#[tauri::command]
pub async fn fetch_github_releases(
    repo_owner: String,
    repo_name: String,
) -> Result<String, String> {
    let url = format!(
        "https://api.github.com/repos/{}/{}/releases",
        repo_owner, repo_name
    );
    let client = reqwest::Client::builder()
        .user_agent("kythia-suite/1.0")
        .timeout(std::time::Duration::from_secs(10))
        .build()
        .map_err(|e| e.to_string())?;

    let response = client.get(&url).send().await.map_err(|e| e.to_string())?;
    let status = response.status().as_u16();
    let body = response.text().await.map_err(|e| e.to_string())?;

    // Return status code prefixed so caller can detect 404/403/etc
    Ok(format!("{}:{}", status, body))
}

/// Download any URL as raw bytes via reqwest (bypasses WebView2 CORS/CSP restrictions)
/// Returns the bytes as a Vec<u8> which Tauri serializes as a JSON array
#[tauri::command]
pub async fn fetch_file_bytes(url: String) -> Result<Vec<u8>, String> {
    let client = reqwest::Client::builder()
        .user_agent("kythia-suite/1.0")
        .timeout(std::time::Duration::from_secs(60))
        .build()
        .map_err(|e| e.to_string())?;

    let response = client.get(&url).send().await.map_err(|e| e.to_string())?;
    if !response.status().is_success() {
        return Err(format!("HTTP {}: {}", response.status().as_u16(), url));
    }
    let bytes = response.bytes().await.map_err(|e| e.to_string())?;
    Ok(bytes.to_vec())
}
