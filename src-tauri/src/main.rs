// Windows 上恒定隐藏控制台：debug 构建直接双击也不会弹黑窗
#![cfg_attr(windows, windows_subsystem = "windows")]

fn main() {
    horiquest_lib::run()
}
