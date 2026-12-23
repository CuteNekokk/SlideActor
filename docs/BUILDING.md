# Building SlideActor v0.1.0

For a ready-to-use app, choose a file in [Releases](https://github.com/CuteNekokk/SlideActor/releases). The steps below build the desktop editor from a clean checkout. They run locally and do not publish anything.

## Web editor and shared tests

Use Node.js 24 with npm. Run these commands from the repository root.

```sh
cd myscript-studio
npm ci
npm run build:preview
npm run test:preview
```

The build writes the standalone HTML file to `../MyScript.html` and prepares the assets for the native app. The web editor and both desktop apps share the same script format. Keep the original browser and file path if you already have drafts in a browser. Export the library before switching builds.

## Windows x64

Use the stable MSVC Rust toolchain (Rust 1.93 or newer), Visual Studio C++ build tools, the Windows SDK and Windows tar. The application uses the WebView2 Runtime. After the shared build, run this command in `myscript-studio`.

```powershell
node scripts/windows.mjs --test
```

The output in `../downloads` includes `SlideActor.exe`, `SlideActor-HTML.zip` and a checksum list for those two files. The EXE has no publisher signature.

## macOS

Use a Mac with Xcode Command Line Tools and stable Rust 1.93 or newer. Install both Rust targets for a universal app. After the shared build, run these commands in `myscript-studio`.

```sh
rustup target add aarch64-apple-darwin x86_64-apple-darwin
node scripts/macos.mjs --test
hdiutil verify ../downloads/SlideActor.dmg
```

The disk image contains a universal app for macOS 13 and later. The packaging script applies an ad hoc signature and verifies both CPU architectures. It does not use an Apple Developer ID or submit the app for notarization.

## Try the build

Start with a temporary OS account or a separate browser profile. Create a script, try Chinese input and a slide cue, quit, reopen and check the cursor and text. Export a library and import it into an empty test profile. Check that the first script keeps its content and that a second import skips duplicates. Keep real manuscripts and personal phrasebooks out of bug reports.

## Verify a download

Get [SHA256SUMS](https://github.com/CuteNekokk/SlideActor/releases/download/v0.1.0/SHA256SUMS) from the same release. In the download folder, compare the result for your file with its line in the list. A mismatch means the file should not be used.

| File | Command |
| --- | --- |
| Windows app | `Get-FileHash -Algorithm SHA256 -LiteralPath .\SlideActor.exe` |
| Mac disk image | `shasum -a 256 SlideActor.dmg` |
| Offline HTML ZIP on Windows | `Get-FileHash -Algorithm SHA256 -LiteralPath .\SlideActor-HTML.zip` |
| Offline HTML ZIP on macOS | `shasum -a 256 SlideActor-HTML.zip` |

A checksum compares the bytes with the release copy. It does not verify the publisher's identity.
