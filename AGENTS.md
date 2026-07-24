# AGENTS.md — context for AI coding agents

This file is the source of truth for product intent and constraints when changing this repository.

## Product goal

**YT Scrolling Killer** is a Chromium Manifest V3 extension that reduces Shorts binge behavior:

1. The user may watch **one** YouTube Short.
2. Scrolling / swiping / key navigation to another Short is **blocked**.
3. On a scroll attempt (or if the Short ID in the URL changes), show a **full-screen overlay** with a single CTA that navigates to `https://www.youtube.com/`.
4. Shorts shelves/rails elsewhere on YouTube are **hidden**.

## Non-negotiable constraints (v1)

- **Always on** — do **not** add a toggle, popup settings, storage flags, or “pause for N minutes”. Disable = user turns off the extension in the browser.
- **No auto-redirect** — overlay must require an explicit button click to go home.
- **No “continue watching” / dismiss** that returns to the Shorts feed without going home.
- **i18n**: English default (`_locales/en`), Italian (`_locales/it`) via `chrome.i18n`. Do not hardcode user-facing strings in JS/CSS except as emergency fallbacks.
- **Stack**: vanilla JS/CSS, no bundler, no TypeScript, no framework unless the maintainer explicitly asks.
- **iOS / Safari Web Extension**: out of scope for v1 (document only).
- **Android**: support via extension-capable browsers (Kiwi, Lemur); do not assume official Chrome Android APIs.

## Repository map

| Path | Purpose |
|------|---------|
| `manifest.json` | MV3 manifest, content script registration, locales, icons |
| `src/content/shorts-blocker.js` | Detection, event blocking, overlay, SPA hooks, shelf hide |
| `src/content/shorts-blocker.css` | Overlay UI + shelf/player freeze styles |
| `_locales/en/messages.json` | English strings |
| `_locales/it/messages.json` | Italian strings |
| `icons/` | Extension icons 16/32/48/128 |
| `docs/ARCHITECTURE.md` | Behavior and data flow |
| `docs/DEVELOPMENT.md` | Local setup and test checklist |
| `README.md` | End-user install and product description (English) |

## Where to change what

- **Block gestures / keys / nav buttons** → `shorts-blocker.js` (`onScrollAttempt`, `onKeyDown`, `onClickCapture`)
- **Overlay copy / CTA** → `_locales/*/messages.json` + overlay builders in `shorts-blocker.js`
- **Hide more Shorts UI surfaces** → CSS selectors in `shorts-blocker.css` **and** `hideShortsShelves()` in JS (YouTube DOM changes often)
- **Permissions / matches** → `manifest.json`

## YouTube fragility

YouTube is a SPA with frequent DOM/class renames. Prefer:

- URL path checks (`/shorts/...`) as the primary signal
- Stable-ish custom elements (`ytd-shorts`, `ytd-reel-shelf-renderer`, `ytd-rich-shelf-renderer[is-shorts]`)
- `yt-navigate-finish` / history hooks + light polling as backup
- Broad CSS `:has(a[href*="/shorts/"])` only where needed; comment why

When fixing “extension stopped working”, update selectors first; avoid rewriting architecture.

## Testing expectations

After behavior changes, verify manually (see `docs/DEVELOPMENT.md`):

1. Single Short plays.
2. Wheel / swipe / ArrowDown → overlay; button → home.
3. Home/search Shorts shelves hidden.
4. Browser language `en` vs `it` → overlay strings.
5. In-app navigation (home → Short → back) does not break the script.

## Do not

- Commit secrets or remote endpoint URLs for “features”
- Add analytics or tracking
- Edit plan files under `.cursor/plans/` unless the user asks
- Introduce a build step without an explicit request
