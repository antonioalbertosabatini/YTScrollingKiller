# YT Scrolling Killer

Browser extension for Chromium that stops infinite scrolling on **YouTube Shorts**. You can watch **one Short at a time**. If you try to scroll to the next one, a block screen appears with a button that takes you back to the YouTube homepage.

## What it does

- Lets you open and play a single Short
- Blocks vertical scrolling, swipe, mouse wheel, and arrow-key navigation between Shorts
- Hides Shorts shelves / rails across YouTube (home, search, channel, and related areas)
- On a scroll attempt (or if the Short URL changes anyway), shows a full-screen overlay with **Go to YouTube home**
- Always on — there is no in-extension toggle. Turn the extension off in the browser to disable it
- UI language: **English** (default) or **Italian**, based on the browser locale

## What it does not do (yet)

- Official **Chrome on Android** (Google Chrome for Android does not support extensions)
- **iOS** (Chrome/Safari Web Extension support is planned as a later roadmap item)
- Settings popup, whitelist, or auto-redirect without a button

## Supported platforms

| Platform | Support |
|----------|---------|
| Chrome / Edge / Brave on **macOS** | Yes (Manifest V3) |
| Chrome / Edge / Brave on **Windows** | Yes (Manifest V3) |
| Android via **Kiwi Browser** or **Lemur Browser** | Yes (load Chromium extension) |
| Chrome on Android (official) | No |
| iOS (any browser) | Not in v1 |

## Install — desktop (Chrome, Edge, Brave)

1. Clone or download this repository.
2. Open the browser’s extensions page:
   - Chrome: `chrome://extensions`
   - Edge: `edge://extensions`
   - Brave: `brave://extensions`
3. Enable **Developer mode**.
4. Click **Load unpacked** and select the project root folder (the folder that contains `manifest.json`).
5. Open [YouTube](https://www.youtube.com/) and try a Short: scrolling should trigger the block overlay.

To update after pulling changes: open the extensions page and click **Reload** on YT Scrolling Killer.

## Install — Android (Kiwi / Lemur)

Official Chrome for Android cannot install extensions. Use a Chromium browser that supports them:

### Kiwi Browser

1. Install [Kiwi Browser](https://kiwibrowser.com/) from the Play Store.
2. Copy this project onto the device (or download a ZIP and unzip it).
3. In Kiwi, open the extensions menu (often via `kiwi://extensions` or the three-dot menu → **Extensions**).
4. Enable developer options if prompted, then load the unpacked extension / install from ZIP depending on Kiwi’s current UI.
5. Visit `m.youtube.com` or `www.youtube.com` and open a Short to verify.

### Lemur Browser

1. Install Lemur Browser from the Play Store.
2. Open the extensions / developer section in Lemur.
3. Load this extension’s folder or ZIP the same way you would for other Chromium extensions.
4. Confirm on YouTube Shorts that scroll is blocked and the home button works.

Exact menu labels can change with browser updates; the requirement is always: **load this repo’s root as an unpacked Manifest V3 extension**.

## Privacy

- Runs only on YouTube pages (`youtube.com` / `m.youtube.com`)
- No analytics, accounts, or remote code
- No data is sent to third parties; logic runs locally in the content script

## How it works (short)

A content script injects on YouTube, freezes Shorts feed navigation, hides Shorts shelves, and shows a localized overlay when a scroll/navigation attempt is detected. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for details.

## Development

See [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md). AI agents should read [AGENTS.md](AGENTS.md) first.

## License

No license file is attached yet. Add one if you distribute this project publicly.
