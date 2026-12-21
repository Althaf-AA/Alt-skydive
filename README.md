<div align="center">

<img src="assets/icon.png" width="96" alt="ALT app icon" />

# Althaf

**Control your desktop with your voice.** Ask Althaf to open an app, type a note or scroll through a page while you keep your hands free. Works in English, Hindi and Hinglish.

[![Download for Windows](https://img.shields.io/badge/Download-Windows-2563eb?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/Althaf-AA/Alt-skydive/releases/latest/download/Althaf-Windows-Setup.exe)
[![Download for Mac](<https://img.shields.io/badge/Download-Mac%20(Apple%20silicon)-111111?style=for-the-badge&logo=apple&logoColor=white>)](https://github.com/Althaf-AA/Alt-skydive/releases/latest/download/Althaf-Mac-AppleSilicon.dmg)

<img src="media/home-althaf.png" width="900" alt="Althaf home screen with the technology background" />

</div>

## Download

| Platform                   | File                                                                                                                            | Notes                                                |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| **Windows 10/11** (64-bit) | [Althaf-Windows-Setup.exe](https://github.com/Althaf-AA/Alt-skydive/releases/latest/download/Althaf-Windows-Setup.exe)       | Installer. Adds Althaf to the Start menu.            |
| **Windows** (portable)     | [Althaf-Windows-Portable.zip](https://github.com/Althaf-AA/Alt-skydive/releases/latest/download/Althaf-Windows-Portable.zip) | Unzip anywhere and run `Althaf.exe`. No install.     |
| **macOS** (Apple silicon)  | [Althaf-Mac-AppleSilicon.dmg](https://github.com/Althaf-AA/Alt-skydive/releases/latest/download/Althaf-Mac-AppleSilicon.dmg) | Open the disk image and drag Althaf to Applications. |

All versions are on the [Releases page](https://github.com/Althaf-AA/Alt-skydive/releases). The update icon at the top turns yellow when a new version is available.

**First launch:** release builds are signed and notarized where supported. Add the required GitHub signing secrets before building a release; unsigned or ad-hoc builds are not published. Voice and desktop control need Microphone, Screen Recording and Accessibility permissions.

## What Althaf can do

- 🎙️ **Hands-free voice.** Say **"Hey Althaf"**, **"Hello Althaf"** or **"Okay Althaf"**. A soft chime tells you it's listening.
- 🌐 **Multilingual.** English, Hindi and Hinglish, with replies in the language you pick under Settings → Language.
- 👀 **Sees your screen.** Althaf finds the right button, link or search box by name.
- 🖱️ **Clicks like a human.** If a click misses or the page changes, Althaf looks again and tries another way.
- 🙌 **Hands-free by default.** Althaf acts without asking for approval. Press **Esc** or **Stop** to interrupt. To review actions first, use **Connections → Approvals**.
- 🧩 **Floating bar.** Press **Ctrl + Space** (Windows) to type a command from anywhere.
- 🎨 **Althaf's look.** A dark, green-lit theme with your chosen assistant name. Change it under **Voice → Assistant name**.

## Getting started

1. **Install** Althaf and open it.
2. **Connect an AI.** Go to **Connections → Add API key**. Althaf works best with **Gemini Live** (get a key from [Google AI Studio](https://aistudio.google.com/apikey)). OpenAI, OpenRouter and other providers work too.
3. **Turn on "Hey Althaf"** (Windows). Open **Voice** and click **Enable "Hey Althaf"**.
4. **Talk.** Say _"Hey Althaf"_, wait for the chime, then for example:
   - _"Open YouTube and play Arijit Singh songs"_
   - _"Open Notepad and write: meeting tomorrow at 10"_
   - _"Scroll this page down"_
   - _"Open a new tab in Chrome and search the weather"_

## Desktop tasks

Name a window for follow-up commands, such as _"Snap Chrome to the left"_, _"Minimize Chrome"_ or _"Close Chrome"_. With several windows open, Althaf uses the active one. Closing a window respects its save prompts.

Say _"Show desktop"_ or _"Press Windows D"_ to show the desktop. Say _"Take a screenshot"_ to save a PNG in **Pictures/Althaf**, or _"Save the screenshot to the Desktop"_ to pick another place. **Connections → Choose file** selects an existing file for Althaf to use. It is remembered until you clear it or quit.

For email attachments, sign in to Gmail in your browser first and give the full recipient address, subject and message. In hands-free mode Althaf sends as soon as you ask. On Mac, or with a custom file picker, select the file yourself.

## Screenshots

| Voice                                                              | Connections                                                         |
| ------------------------------------------------------------------ | ------------------------------------------------------------------- |
| <img src="media/voice-althaf.png" alt="Voice settings with Hey Althaf" /> | <img src="media/connections-althaf.png" alt="Connections and approvals" /> |

## Privacy and safety

- **Your API key stays on your computer.** It is encrypted with your operating system's secure storage and sent only to the AI provider you chose.
- **Screen and voice** go to your chosen AI provider while a session is running. By default, after an action-based task is marked complete, its request and a fresh screenshot are also sent to a separate verifier in **Settings → More → Verify actions**. This may cost extra. Configure a second provider there or turn verification off; without a verifier, Althaf will not report the task as complete. Close sensitive windows first.
- **"Hey Althaf"** is recognized locally by Windows speech recognition. No audio leaves your computer until you wake Althaf.
- **Hands-free acts without asking.** Althaf can misread a request or click the wrong control, including Send, uploads and purchases. Keep the screen in view and press **Esc** to stop.
- **Usage analytics** are off by default. To opt in or out, open **Activity → Share usage with Google Analytics**. Your commands, keys, screenshots and recordings are never sent. See [ANALYTICS.md](ANALYTICS.md).
- Live AI providers charge for usage. Check your provider's pricing.

## Build from source

You need [Node.js 22.13+](https://nodejs.org), Git, CMake and a C++ toolchain
(Visual Studio Build Tools on Windows or Xcode Command Line Tools on macOS).

```bash
git clone https://github.com/Althaf-AA/Alt-skydive.git
cd Alt-skydive
npm ci
npm run whisper       # build the local speech server and download its model
npm start            # run Althaf in development
npm test             # run the tests
npx electron-builder --win   # build the Windows installer into dist/
```

Mac builds must be made on a Mac (`npm run whisper` followed by
`npx electron-builder --mac`). `npm run pack` and `npm run dist` build the local
speech server automatically. Releases are built by GitHub Actions when a
version tag such as `v0.6.2` is pushed. See
[.github/workflows/release.yml](.github/workflows/release.yml).
For cross-architecture builds, set `OPENSKY_BUILD_ARCH` to the target (`x64` or
`arm64`) when building Whisper; packaging verifies the architecture matches.

To publish a signed release, add these repository Actions secrets:
`WINDOWS_CERTIFICATE_BASE64`, `WINDOWS_CERTIFICATE_PASSWORD`,
`MAC_CERTIFICATE_BASE64`, `MAC_CERTIFICATE_PASSWORD`, `APPLE_ID`,
`APPLE_APP_SPECIFIC_PASSWORD` and `APPLE_TEAM_ID`.

---

<div align="center">

Maintained by **Althaf** · Released under the [MIT License](LICENSE).

</div>
