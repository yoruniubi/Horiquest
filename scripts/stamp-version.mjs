// 把 tag 的版本号写进包清单、Tauri 配置和 Cargo 清单，产物名才会跟着 tag 走
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const tag = process.argv[2] ?? process.env.GITHUB_REF_NAME ?? "";
const version = tag.replace(/^v/, "");
if (!/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(version)) {
  console.error(`tag 不是 v*.*.*：${tag || "(空)"}`);
  process.exit(1);
}

function stamp(file, pattern, optional = false) {
  if (optional && !existsSync(file)) {
    console.warn(`跳过 ${file}：文件不存在`);
    return;
  }
  const before = readFileSync(file, "utf8");
  if (!pattern.test(before)) {
    console.error(`没在 ${file} 里找到版本号`);
    process.exit(1);
  }
  writeFileSync(file, before.replace(pattern, (_, head, _old, tail) => `${head}${version}${tail}`));
}

stamp("package.json", /("version": ")([^"]+)(")/);
stamp("package-lock.json", /("version": ")([^"]+)(")/);
stamp("package-lock.json", /("packages": \{\s*"": \{[\s\S]*?"version": ")([^"]+)(")/);
stamp("src-tauri/tauri.conf.json", /("version": ")([^"]+)(")/);
stamp("src-tauri/Cargo.toml", /(\[package\][\s\S]*?\r?\nversion = ")([^"]+)(")/);
// 换行写成 \r?\n：Windows runner 上的 checkout 可能是 CRLF
stamp("src-tauri/Cargo.lock", /(name = "horiquest"\r?\nversion = ")([^"]+)(")/, true);

console.log(`版本号已写成 ${version}`);
