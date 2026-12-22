# SlideActor · Private preview

这是 SlideActor 内部试用版的构建仓库。Windows 和 macOS 共用编辑器，HTML 版可在电脑浏览器中离线打开。

## 手动构建

1. 进入 **Actions → Build SlideActor preview → Run workflow**，选择 `main`。默认 `all` 构建全部版本。只需复测一边时选 `macos` 或 `windows`，后者同时生成 HTML。
2. 等待 Windows 和 Mac 两项检查完成。构建只在私有仓库内手动运行。
3. 在本次运行的 **Artifacts** 区域下载试用文件。文件保留 7 天。运行流程不会创建 Release 或公开下载链接。

| 选择 | 使用方式 |
| --- | --- |
| SlideActor.exe | Windows x64，使用本机 WebView2。预览版未进行代码签名。 |
| SlideActor.dmg | macOS 13 及以上，包含 Apple 芯片与 Intel 两种架构。使用本地临时签名，未经 Apple 开发者签名或公证，系统可能会拦截。 |
| SlideActor-HTML.zip | 解压后从固定位置用浏览器打开 SlideActor.html。 |

## 测试和迁移

- 用临时测试稿验证开始页、中文输入、保存、退出和重开。Mac 上请分别测试关闭窗口和 ⌘Q。
- 各版本独立保存。使用原浏览器和原路径打开旧稿，从开始页选择 **稿库 → 导出整个稿库**，再到新版本选择 **稿库 → 导入稿库**。核对新增数量后再合并。
- 个人备份和稿件留在自己的设备上。整库备份包含所有稿件和个人词库，分享单篇时只导出 `.slideactor` 文件。

## 本机构建

在 `myscript-studio` 中使用 Node.js 24 运行 `npm ci`、`npm run build:preview` 和 `npm run test:preview`。桌面包还需 Rust stable。

- Windows x64 需要 MSVC C++ 构建工具、Windows SDK 和 tar。运行 `node scripts/windows.mjs --test`。
- macOS 需要 Xcode Command Line Tools。运行 `rustup target add aarch64-apple-darwin x86_64-apple-darwin` 后运行 `node scripts/macos.mjs --test`。

本仓库只保留内部构建输入。打包脚本在项目根目录的 `downloads` 中生成文件。若启用 GitHub Actions，标准私有仓库的运行时间和文件存储计入账号额度。
