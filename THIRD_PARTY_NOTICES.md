# Third-party notices · 第三方许可说明

SlideActor v0.1.0

Third-party code, fonts and icons retain their own licenses. The [SlideActor License](./LICENSE) applies to the project’s original work. You can read the notices without sending a script anywhere.

- **Windows and macOS** — From **My scripts**, select **Library → Third-party notices** to save `SlideActor-Notices.txt`. Each build includes a list of Rust packages for its target, upstream source links and license texts. The list also includes build dependencies.
- **Offline HTML** — Open the unzipped `SlideActor.html` in a text editor and search for `Third-party software and font notices` near the end of the file.

第三方代码、字体和图标分别遵循原许可。在 Windows 或 Mac 的「我的稿件」中打开「稿库 → 第三方许可说明」，可以保存本机版本的声明。离线版请用文本编辑器打开解压后的 HTML，搜索上面的英文标题。下面列出前端组件版本、部分桌面依赖的源码及词库参考资料。

## Web libraries, icons and fonts

The [web dependency lockfile](./myscript-studio/package-lock.json) records the exact packages. The bundled notices include the copyright statements for Courier Prime, Inter and the Lucide icons, including icons derived from Feather.

| Package | Version | License |
| --- | --- | --- |
| [@fontsource/courier-prime](https://www.npmjs.com/package/@fontsource/courier-prime/v/5.3.1) | 5.3.1 | OFL-1.1 |
| [@fontsource-variable/inter](https://www.npmjs.com/package/@fontsource-variable/inter/v/5.3.2) | 5.3.2 | OFL-1.1 |
| [lucide-react](https://www.npmjs.com/package/lucide-react/v/1.94.0) | 1.94.0 | ISC and MIT for applicable Feather-derived icons |
| [react](https://www.npmjs.com/package/react/v/19.2.0) | 19.2.0 | MIT |
| [react-dom](https://www.npmjs.com/package/react-dom/v/19.2.0) | 19.2.0 | MIT |
| [scheduler](https://www.npmjs.com/package/scheduler/v/0.27.0) | 0.27.0 | MIT |
| [prosemirror-model](https://www.npmjs.com/package/prosemirror-model/v/1.25.13) | 1.25.13 | MIT |
| [prosemirror-state](https://www.npmjs.com/package/prosemirror-state/v/1.4.4) | 1.4.4 | MIT |
| [prosemirror-view](https://www.npmjs.com/package/prosemirror-view/v/1.44.4) | 1.44.4 | MIT |
| [prosemirror-commands](https://www.npmjs.com/package/prosemirror-commands/v/1.7.2) | 1.7.2 | MIT |
| [prosemirror-history](https://www.npmjs.com/package/prosemirror-history/v/1.5.3) | 1.5.3 | MIT |
| [prosemirror-keymap](https://www.npmjs.com/package/prosemirror-keymap/v/1.2.3) | 1.2.3 | MIT |
| [prosemirror-transform](https://www.npmjs.com/package/prosemirror-transform/v/1.13.0) | 1.13.0 | MIT |
| [orderedmap](https://www.npmjs.com/package/orderedmap/v/2.1.1) | 2.1.1 | MIT |
| [w3c-keyname](https://www.npmjs.com/package/w3c-keyname/v/2.2.8) | 2.2.8 | MIT |
| [rope-sequence](https://www.npmjs.com/package/rope-sequence/v/1.3.4) | 1.3.4 | MIT |

## Desktop dependencies

The [Rust lockfile](./myscript-studio/src-tauri/Cargo.lock) records versions and source archive checksums. [The notice generator](./myscript-studio/scripts/notices.mjs) reads the published packages for the build target. For a package listed there, its crates.io page provides the source archive for that version.

The following unmodified Rust packages are available under the [Mozilla Public License 2.0](https://www.mozilla.org/en-US/MPL/2.0/). The links below provide their corresponding source code. The terms for SlideActor do not restrict your rights in these files.

| Component | Version | Source |
| --- | --- | --- |
| cssparser | 0.36.0 | [Browse](https://docs.rs/crate/cssparser/0.36.0/source/) · [Download source](https://crates.io/api/v1/crates/cssparser/0.36.0/download) |
| cssparser-macros | 0.6.1 | [Browse](https://docs.rs/crate/cssparser-macros/0.6.1/source/) · [Download source](https://crates.io/api/v1/crates/cssparser-macros/0.6.1/download) |
| dtoa-short | 0.3.5 | [Browse](https://docs.rs/crate/dtoa-short/0.3.5/source/) · [Download source](https://crates.io/api/v1/crates/dtoa-short/0.3.5/download) |
| option-ext | 0.2.0 | [Browse](https://docs.rs/crate/option-ext/0.2.0/source/) · [Download source](https://crates.io/api/v1/crates/option-ext/0.2.0/download) |
| selectors | 0.36.1 | [Browse](https://docs.rs/crate/selectors/0.36.1/source/) · [Download source](https://crates.io/api/v1/crates/selectors/0.36.1/download) |

## Phrasebook references · 词库参考资料

The phrasebook pairs commonly used English expressions with Chinese search terms, explanations and examples written for classroom talks. The examples use fictional names and figures. The following resources informed topic selection, speech structure and usage checks. They do not imply endorsement.

词库按演讲场景组织常用英文表达，配上中文检索词、释义和课堂例句。例句中的人物和数字为虚构，请勿用作报告证据。以下资料用于设计分类、了解演讲结构和核对用法。

- [RMIT Learning Lab — Creating cohesion](https://learninglab.rmit.edu.au/assessments/presentations/creating-cohesion/)
- [University of Sydney — Structuring a presentation](https://www.sydney.edu.au/students/learning-support/study-skills/oral-presentations/structure-presentation.html)
- [University of Portsmouth — Speaking skills and presentations](https://library.port.ac.uk/academic-support/presentations-and-group-work/speaking-skills-and-presentations)
- University of Manchester, Academic Phrasebank — [Compare and contrast](https://www.phrasebank.manchester.ac.uk/compare-and-contrast/) and [Signalling transition](https://www.phrasebank.manchester.ac.uk/signalling-transition/)
- Cambridge English–Chinese Dictionary — [of course](https://dictionary.cambridge.org/dictionary/english-chinese-simplified/of-course), [admittedly](https://dictionary.cambridge.org/dictionary/english-chinese-simplified/admittedly), [granted](https://dictionary.cambridge.org/dictionary/english-chinese-simplified/granted), [so](https://dictionary.cambridge.org/dictionary/english-chinese-simplified/so) and [contrary](https://dictionary.cambridge.org/dictionary/english-chinese-simplified/contrary)
