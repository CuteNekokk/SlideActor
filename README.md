<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/readme/title-dark.png">
    <img src="./docs/readme/title-light.png" width="448" alt="SlideActor — Add a little ritual to your presentation.">
  </picture>
</h1>

<p align="center">
  <strong>A screenplay-style editor for academic talks in English.</strong><br>
  <sub>Free · Works offline · No account required</sub>
</p>

<p align="center">
  <a href="https://github.com/CuteNekokk/SlideActor/releases/download/v0.1.0/SlideActor.exe"><strong>Download for Windows</strong></a>
  &nbsp; · &nbsp;
  <a href="https://github.com/CuteNekokk/SlideActor/releases/download/v0.1.0/SlideActor.dmg"><strong>Download for Mac</strong></a>
  &nbsp; · &nbsp;
  <a href="https://github.com/CuteNekokk/SlideActor/releases/download/v0.1.0/SlideActor-HTML.zip"><strong>Offline HTML</strong></a>
  <br><sub><a href="https://github.com/CuteNekokk/SlideActor/releases/tag/v0.1.0">v0.1.0</a> · Choose one download · <a href="https://github.com/CuteNekokk/SlideActor/releases/download/v0.1.0/SHA256SUMS">SHA-256</a></sub>
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#shortcuts">Shortcuts</a> ·
  <a href="#why-slideactor">Why SlideActor?</a> ·
  <a href="./README.zh-CN.md">中文说明</a>
</p>

## [01](./docs/readme/words.gif) Write your line

Ready to present your findings? Type `/chart` and press **Enter** to insert *Let's take a look at*. Finish the line with *our results.*

> Let's take a look at our results.

![Typing /chart, choosing the first suggestion and finishing the line.](./docs/readme/words.gif)

## [02](./docs/readme/cue.gif) Decide when to show the chart

To show the chart before you speak, place the cursor at the start of the line. Type `//chart` or `//show data` and press **Enter**. Your cue appears just above the line.

> (Show data)  
> Let's take a look at our results.

![Inserting (Show data) above the spoken line and finding the cue in the phrasebook.](./docs/readme/cue.gif)

## What is SlideActor?

SlideActor is an offline script editor for students who present in English, especially those who plan their talks in another language. Use it on Windows, on a Mac or in a desktop browser. Each slide reads like a scene, with speakers, lines and stage directions.

## Why SlideActor?

**A good presentation is more than the words you say.**

SlideActor helps you capture the little details of your performance, from pauses and gestures to slide changes and interactions with your audience. With those cues right beside your lines, you can rehearse the whole talk and refine your delivery with each run-through.

## [03](./docs/readme/handoff.gif) Hand over to a classmate

It’s Mia’s turn to speak. Type `/handover` or search in Chinese with `/交接`. Choose *I'll now hand over to* and add her name.

> I'll now hand over to Mia.

![Looking up 交接, choosing an English phrase and adding Mia’s name.](./docs/readme/handoff.gif)

## [04](./docs/readme/phrasebook.gif) Save your own phrases

The built-in phrasebook has 250 English expressions for 47 situations. To save a line of your own, open **Phrasebook → Add phrase**.

For example, save *Here’s the surprising part.* with the keyword 意外. Next time, type `/意外` to find it.

![Saving “Here’s the surprising part.” with the keyword 意外 and inserting it from the phrasebook.](./docs/readme/phrasebook.gif)

## [05](./docs/readme/numbers.gif) Match your group’s slide numbers

Suppose you’re presenting slides **7, 8 and 12**. Set the third slide heading to **12**, then change the first to **7**. The middle one updates to **8** automatically.

If your part changes, click a fixed number and choose **Auto** to resume automatic numbering.

![Changing the first slide number to 7 updates the second to 8 while the third stays at 12.](./docs/readme/numbers.gif)

## [06](./docs/readme/read.gif) Rehearse the whole talk

Open **Two-page view** and say your lines aloud. Look up after a question and give the audience a moment to answer. Point to the chart as you explain it. If a sentence trips you up, double-click the paragraph to edit it in place.

A page break in your script won’t change the slide number.

![Opening Two-page view, double-clicking a question and revising it in the editor.](./docs/readme/read.gif)

## [07](./docs/readme/save.gif) Keep writing on another computer

1. Press **Ctrl+S** or **⌘S** on a Mac to download the current draft as a `.slideactor` file.
2. Take that file to the other computer. Launch SlideActor and select **Open** on the home screen. Choose your draft.
3. Download the revised draft when you finish. Import that copy the next time you switch computers.

Each import creates a new draft and keeps the original. Changes don’t sync automatically. You can also import older `.myscript` files.

**Taking all your work with you?** Choose **Library → Export library** on the original home screen. In the other version or on another computer, choose **Library → Import library** and select the `.slideactor-backup` file. Review the counts and click **Add to library**. This carries over scripts, covers, personal phrases and writing rules. Different drafts with the same title stay separate. Existing rules take priority if shortcuts match.

Keep library backups private. Share a single talk as a `.slideactor` file. To copy just your phrases, choose **Export phrasebook** in **Phrasebook** on one computer and **Merge phrasebook** on the other.

![Downloading an editable script from the More menu and importing it as a new draft.](./docs/readme/save.gif)

## Quick start

| Choose one | First launch | Where your work lives |
| --- | --- | --- |
| [Windows](https://github.com/CuteNekokk/SlideActor/releases/download/v0.1.0/SlideActor.exe) · x64 | Put **SlideActor.exe** on your desktop and double-click it | In the local library for your Windows account |
| [Mac](https://github.com/CuteNekokk/SlideActor/releases/download/v0.1.0/SlideActor.dmg) · macOS 13+ | Open **SlideActor.dmg**, drag SlideActor into **Applications** and launch it from there | In the local library for your Mac account |
| [Offline HTML](https://github.com/CuteNekokk/SlideActor/releases/download/v0.1.0/SlideActor-HTML.zip) · Windows / Mac | Unzip the file, keep **SlideActor.html** in a permanent folder and open it in a desktop browser | In your browser profile. Keep the same file path |

The Windows app requires [WebView2](https://developer.microsoft.com/en-us/microsoft-edge/webview2/). It is unsigned, so [SmartScreen may show a warning](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/smartscreen-reputation). The Mac app runs on Apple silicon and Intel. It has an ad hoc signature and has not been notarized by Apple. [macOS may be unable to verify the developer](https://support.apple.com/en-us/102445). If your system blocks the app, try the offline HTML version.

**Your first script**

1. Launch SlideActor. **My scripts** starts empty. Use the language menu in the upper right to switch between English and Simplified Chinese.
2. Start with **New script**, fill in the cover and select **Script**. If you already have a draft, select it from **My scripts** or choose **Open** to import a file.
3. Type `/` for a phrase or `//` for a cue. Use **↑ ↓** to choose, **Enter** to insert or **Esc** to cancel.
4. In dialogue, type `im` and press **Space** to get `I'm`. Undo once to keep the original word. Use **More → Writing assistance** to turn off autocorrection, add personal rules or enable browser spell check.

### Save and export

**Each version saves locally. There is no automatic sync.** Click SlideActor at the top left to return home. Export your library before changing computers or versions.

- On Windows and Mac, **Saved on this PC** or **Saved on this Mac** means your user account has a local copy. Select **Library → Open library folder** to find drafts and automatic backups. Keep a separate copy of important work elsewhere.
- In the HTML version, **Saved locally** means the current browser holds your drafts. Export a backup before moving or renaming the HTML file, switching browsers or clearing browser data. Open older drafts in the original browser at the original path.

| To keep | Choose |
| --- | --- |
| All drafts, personal phrases and writing rules | **Library → Export library** on the home screen |
| An editable script | **More → Download .slideactor** |
| Plain text with your cues | **More → Download text** |
| A printed copy or PDF | **More → Print / Save as PDF**, then select a printer or **Save as PDF** in the print dialog |

## Shortcuts

| Type | What you get |
| --- | --- |
| `/chart` | English phrases for introducing a chart |
| `//chart` or `//show data` | (Show data) |
| `/handover` | Phrases for handing over to a teammate |
| `//hand over` | (Hand over) |
| `//pause` | (Pause) |
| `//slow down` | (Slow down) |
| `//next slide` | A (next slide) cue and a new slide heading. You still advance the slides yourself |
| `//theend` | THE END. on its own line, bold and underlined |

## Roadmap

The next round of testing will focus on writing and rehearsing real class presentations. Plans include reading on iPhone and iPad, a Word add-in and optional iCloud sync.

[What’s in v0.1.0](./docs/RELEASE-v0.1.0.md) · [Build from source](./docs/BUILDING.md)

## Feedback

Found a bug or have a phrase to suggest? Email me at **[cutenekokit@gmail.com](mailto:cutenekokit@gmail.com?subject=SlideActor%20feedback)**.

For bugs, include your operating system, browser and what you did just before the problem came up. For phrase suggestions, share the keyword and what you wanted to say. Please leave private drafts out of your email.

## License

Individuals, schools and businesses can use SlideActor free of charge, including for paid talks. Your scripts are yours. You may modify and share the software for free under the [SlideActor License](./LICENSE). Keep the notices and identify any changes. Selling the app or a modified version, or offering it as a paid editing service, requires prior written permission.

[License](./LICENSE) · [中文许可](./LICENSE.zh-CN.md) · [Third-party software, fonts and phrasebook credits](./THIRD_PARTY_NOTICES.md)

[Windows](https://github.com/CuteNekokk/SlideActor/releases/download/v0.1.0/SlideActor.exe) · [Mac](https://github.com/CuteNekokk/SlideActor/releases/download/v0.1.0/SlideActor.dmg) · [Offline HTML](https://github.com/CuteNekokk/SlideActor/releases/download/v0.1.0/SlideActor-HTML.zip) · [Downloads and checksums](https://github.com/CuteNekokk/SlideActor/releases/tag/v0.1.0) · [Shortcuts](#shortcuts) · [中文说明](./README.zh-CN.md)

---

<details>
<summary>One last shortcut · <code>//theend</code></summary>

![Inserting THE END. on a separate line without adding a slide.](./docs/readme/end.gif)

</details>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/readme/end-dark.png">
    <img src="./docs/readme/end-light.png" width="136" alt="THE END.">
  </picture>
</p>
