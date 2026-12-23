<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/readme/title-zh-dark.png">
    <img src="./docs/readme/title-zh-light.png" width="390" alt="SlideActor — 给你的 Present 加点仪式感。">
  </picture>
</h1>

<p align="center">
  <strong>为英文课堂汇报设计的剧本式讲稿编辑器。</strong><br>
  <sub>免费 · 离线使用 · 无需账号</sub>
</p>

<p align="center">
  <a href="https://github.com/CuteNekokk/SlideActor/releases/download/v0.1.0/SlideActor.exe"><strong>下载 Windows 版</strong></a>
  &nbsp; · &nbsp;
  <a href="https://github.com/CuteNekokk/SlideActor/releases/download/v0.1.0/SlideActor.dmg"><strong>下载 Mac 版</strong></a>
  &nbsp; · &nbsp;
  <a href="https://github.com/CuteNekokk/SlideActor/releases/download/v0.1.0/SlideActor-HTML.zip"><strong>下载离线 HTML 版</strong></a>
  <br><sub><a href="https://github.com/CuteNekokk/SlideActor/releases/tag/v0.1.0">v0.1.0</a> · 任选一种即可 · <a href="https://github.com/CuteNekokk/SlideActor/releases/download/v0.1.0/SHA256SUMS">文件校验值</a></sub>
</p>

<p align="center">
  <a href="#快速开始">快速开始</a> ·
  <a href="#常用指令">常用指令</a> ·
  <a href="#为什么用-slideactor">为什么用 SlideActor</a> ·
  <a href="./README.md">English</a>
</p>

## [01](./docs/readme/words.gif) 写下你要说的话

准备展示研究结果时，输入 `/数据` 或 `/chart`，按 **回车** 插入 *Let's take a look at*，再补上 *our results.*

> Let's take a look at our results.

![输入 /chart，选中第一条英文表达，接着写完这句台词。](./docs/readme/words.gif)

## [02](./docs/readme/cue.gif) 标出什么时候放图

想先放图再开口？把光标放到刚才那句话前，输入 `//数据`、`//chart` 或 `//show data`，按 **回车**。台词上方就会多一行动作提示。

> (Show data)  
> Let's take a look at our results.

![在台词上方插入 (Show data)，再从词库查看这条动作提示。](./docs/readme/cue.gif)

## 什么是 SlideActor

SlideActor 是一款离线讲稿编辑器，可以在 Windows、Mac 或电脑浏览器里使用。如果你习惯先用中文构思，再用英语做学术展示，可以直接用中文关键词找英文表达。每页 PPT 对应一段剧本，讲者、台词和动作提示都写在一起。

## 为什么用 SlideActor

**一场好的演讲，除了说什么，也在于怎么讲。**

写稿时，你可以顺手在台词旁记下哪里要停顿、什么时候做手势或换页、问完问题给大家留几秒钟思考。排练时，把这些细节连起来走一遍，试试哪句话该讲慢一点，哪张图可以晚两秒再放。

## [03](./docs/readme/handoff.gif) 用中文找一句英文

轮到 Mia 接着讲了。输入 `/交接` 或 `/handover`，选中 *I'll now hand over to*，再加上她的名字。

> I'll now hand over to Mia.

![用中文关键词「交接」找到英文表达，再输入 Mia 的名字。](./docs/readme/handoff.gif)

## [04](./docs/readme/phrasebook.gif) 留下自己常用的表达

内置词库收录了 250 条英文表达，涵盖 47 个演讲场景。你也可以打开 **词库 → 添加词条**，存下自己常说的话。

比如，给 *Here’s the surprising part.* 配上关键词「意外」。下次写稿时，输入 `/意外` 就能找到它。

![给 Here’s the surprising part. 添加中文关键词「意外」，再从词库插入讲稿。](./docs/readme/phrasebook.gif)

## [05](./docs/readme/numbers.gif) 沿用小组 PPT 的页码

假设你只负责第 **7、8、12** 页。先把第三个幻灯片标题的编号固定为 **12**，再把第一个改成 **7**。中间的编号会自动变成 **8**。

分工有变时，点一下固定的编号，选 **自动** 就能恢复连续编号。

![第一段改为第 7 页后，第二段自动变成第 8 页，第三段仍是第 12 页。](./docs/readme/numbers.gif)

## [06](./docs/readme/read.gif) 从头到尾排练一遍

打开 **双页通读**，照着稿子讲一遍。问完问题，抬头等几秒。讲到图表时，试着指给大家看。遇到说不顺的句子，双击那一段就能回到原处修改。

稿纸翻页时，PPT 的页码保持不变。

![切换到双页通读，双击一句提问，回到原段落修改措辞。](./docs/readme/read.gif)

## [07](./docs/readme/save.gif) 换台电脑接着写

1. 按 **Ctrl+S**（Mac 用 **⌘S**），下载当前稿件的 `.slideactor` 文件。
2. 把稿件带到另一台电脑。打开任一版本的 SlideActor，在开始页点 **打开**，再选中稿件。
3. 改完后重新下载，下一次接着写时导入最新的那份。

每次导入都会新建一份稿，原稿会保留。两台电脑之间不会自动同步。旧版 `.myscript` 文件也能直接导入。

**想带走所有稿件？** 在原来的开始页选 **稿库 → 导出整个稿库**。把得到的 `.slideactor-backup` 文件带到另一台电脑或另一个版本，选 **稿库 → 导入稿库**，核对新增数量后点 **合并到稿库**。封面、正文、个人词条和纠正规则会一起带过去。内容不同的同名稿件会分开保留。相同快捷词沿用本机规则。

整库备份含私人内容，请自己保管。只分享一篇讲稿时，用 `.slideactor` 文件。只想带走个人词库时，在 **词库** 里选 **导出个人词库**，再到另一台电脑上选 **合并个人词库**。

![从更多菜单下载可编辑稿件，再把文件导入为一份新稿。](./docs/readme/save.gif)

## 快速开始

| 选哪个版本 | 第一次打开 | 稿件存在哪 |
| --- | --- | --- |
| [Windows 版](https://github.com/CuteNekokk/SlideActor/releases/download/v0.1.0/SlideActor.exe) · x64 | 把 **SlideActor.exe** 放到桌面，双击打开 | 当前 Windows 用户的本地稿库 |
| [Mac 版](https://github.com/CuteNekokk/SlideActor/releases/download/v0.1.0/SlideActor.dmg) · macOS 13 及以上 | 打开 **SlideActor.dmg**，把 SlideActor 拖入「应用程序」，从那里启动 | 当前 Mac 用户的本地稿库 |
| [离线 HTML 版](https://github.com/CuteNekokk/SlideActor/releases/download/v0.1.0/SlideActor-HTML.zip) · Windows / Mac | 解压，把 **SlideActor.html** 放在固定位置，用电脑浏览器打开 | 当前浏览器的用户配置中，请保留原文件路径 |

Windows 版需要 [WebView2 运行时](https://developer.microsoft.com/en-us/microsoft-edge/webview2/)。程序尚未签名，可能出现 [SmartScreen 提示](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/smartscreen-reputation)。Mac 版兼容 Apple 芯片和 Intel，使用临时签名，未经 Apple 公证。[macOS 可能无法验证开发者](https://support.apple.com/en-us/102445)。遇到拦截时，可以直接选离线 HTML 版。

**第一次写稿**

1. 打开后先看到 **My scripts**。首次使用时稿库为空。点右上角的 **EN → 简体中文** 切换界面。
2. 点 **新建讲稿**，填写封面后点 **正文**。已有稿件可以在 **我的稿件** 中继续写，也可以点 **打开** 导入文件。
3. 输入 `/` 查英文表达，输入 `//` 查动作提示。使用中文输入法时，先确认汉字，再用 **↑ ↓** 选择，按 **回车** 插入或 **Esc** 取消。
4. 在台词里输入 `im` 再按空格，就会得到 `I'm`。撤销一次即可恢复原词。在 **更多 → 写作辅助** 里可以关闭自动纠正、添加个人规则或开启浏览器拼写检查。

### 保存与导出

**稿件保存在本机，不会自动同步。** 点左上角的 SlideActor 回到开始页。更换版本或电脑前，先导出整个稿库。

- Windows 和 Mac 版显示 **已存本机** 后，可在 **稿库 → 打开稿库文件夹** 查看稿件和自动备份。重要稿件请另存一份到其他位置。
- HTML 版的 **已存本地** 指当前浏览器中的草稿。移动或重命名 HTML 文件、更换浏览器或清理浏览器数据前，请先导出备份。旧版用户请在原浏览器、原路径取出旧稿。

| 想做什么 | 在哪里操作 |
| --- | --- |
| 备份所有稿件、个人词库和纠正规则 | 开始页 **稿库 → 导出整个稿库** |
| 留一份能继续编辑的稿件 | **更多 → 下载可编辑稿件 (.slideactor)** |
| 只带走文字和动作提示 | **更多 → 下载纯文本** |
| 打印讲稿或存成 PDF | **更多 → 打印 / 另存为 PDF**，在打印窗口选择打印机或「另存为 PDF」 |

## 常用指令

| 英文输入 | 中文输入 | 结果 |
| --- | --- | --- |
| `/chart` | `/数据` | 介绍图表的英文表达 |
| `//chart`、`//show data` | `//数据` | (Show data) |
| `/handover` | `/交接` | 把话交给下一位讲者的英文表达 |
| `//hand over` | `//交接` | (Hand over) |
| `//pause` | `//停顿` | (Pause) |
| `//slow down` | `//慢` | (Slow down) |
| `//next slide` | `//换页` | 标出 (next slide) 并新建幻灯片标题。演讲时仍需手动切 PPT |
| `//theend` | `//剧终` | 另起一行，插入加粗并带下划线的 THE END. |

## 后续计划

下一步想看看大家在真实课堂上怎么用这套方法写稿和排练。iPhone 和 iPad 阅读、Word 插件和可选的 iCloud 同步都在计划中。

[查看 v0.1.0 更新说明](./docs/RELEASE-v0.1.0.md) · [从源码构建](./docs/BUILDING.md)

## 反馈

遇到问题，或者有更地道的英文说法想推荐，欢迎直接给我写邮件。

**[cutenekokit@gmail.com](mailto:cutenekokit@gmail.com?subject=SlideActor%20feedback)**

如果编辑器出了问题，请告诉我你用的系统、浏览器和出错前的操作。如果是词库建议，发来关键词和你想表达的意思就好。请别附上私人稿件。

## 使用许可

个人、学校和企业都可以免费用 SlideActor 写稿、排练和做收费演讲。你的讲稿由你支配。可以按许可修改和免费分享软件，保留许可与署名并标明改动。出售原版或改版、提供收费编辑服务等商业分发方式需要事先取得书面授权。

[中文许可](./LICENSE.zh-CN.md) · [英文原文](./LICENSE) · [第三方软件、字体和词库说明](./THIRD_PARTY_NOTICES.md)

[Windows 版](https://github.com/CuteNekokk/SlideActor/releases/download/v0.1.0/SlideActor.exe) · [Mac 版](https://github.com/CuteNekokk/SlideActor/releases/download/v0.1.0/SlideActor.dmg) · [离线 HTML 版](https://github.com/CuteNekokk/SlideActor/releases/download/v0.1.0/SlideActor-HTML.zip) · [下载与校验](https://github.com/CuteNekokk/SlideActor/releases/tag/v0.1.0) · [常用指令](#常用指令) · [English](./README.md)

---

<details>
<summary>最后一条指令 · <code>//theend</code></summary>

![插入独立成行的 THE END.，保持当前幻灯片编号。](./docs/readme/end.gif)

</details>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/readme/end-dark.png">
    <img src="./docs/readme/end-light.png" width="136" alt="THE END.">
  </picture>
</p>
