# Architecture

## Overview

YT Scrolling Killer is a Manifest V3 content-script extension. There is no background service worker and no settings UI. All runtime behavior lives in the content script injected on YouTube pages.

```mermaid
flowchart TD
  inject[Content script on youtube.com] --> detect[Detect Shorts path or shelves]
  detect --> freeze[Block scroll swipe keys nav]
  detect --> hide[Hide Shorts shelves]
  freeze --> watch[Watch URL short ID]
  watch -->|scroll attempt or ID change| overlay[Show overlay]
  overlay -->|CTA click| home[Assign youtube.com home]
```

## Injection

Defined in `manifest.json`:

- Matches: `www.youtube.com`, `m.youtube.com`, `youtube.com`
- `run_at`: `document_start` so listeners attach before most page scripts
- JS: `src/content/shorts-blocker.js`
- CSS: `src/content/shorts-blocker.css`

## Shorts player freeze (`/shorts/*`)

When the path matches `/shorts/...`:

1. `html` gets class `ysk-active` for CSS overflow / control hiding.
2. The first Short ID in the URL is stored as `lockedShortId`.
3. Capture-phase listeners block:
   - `wheel`
   - vertical `touchmove`
   - `ArrowUp` / `ArrowDown` / `PageUp` / `PageDown` / `Home` / `End`
   - clicks on next/previous navigation controls
4. If the Short ID in the URL changes while still on `/shorts/`, the overlay is shown (covers SPA navigation that bypassed gesture blocks).

Leaving `/shorts/` clears the lock and hides the overlay.

## Overlay lifecycle

- Element id: `ysk-block-overlay`
- Created once, labeled via `chrome.i18n` (`overlayTitle`, `overlayBody`, `overlayButton`)
- Visible class: `ysk-visible`
- On show: all page `<video>` elements are paused; a capture `play` listener plus a short interval keep them paused while the overlay is open
- CTA always navigates with `location.assign('https://www.youtube.com/')`
- No dismiss control other than the CTA (by product design)
- Leaving `/shorts/` hides the overlay and clears the keep-paused listeners

## Shorts shelves

Outside the dedicated player, Shorts discovery surfaces are hidden so users are less likely to re-enter the infinite reel:

- CSS rules target known shelf renderers (`ytd-reel-shelf-renderer`, `ytd-rich-shelf-renderer[is-shorts]`, mobile equivalents, `:has(a[href*="/shorts/"])` variants)
- `hideShortsShelves()` also marks matching nodes with `.ysk-hide-shorts-shelf` on DOM mutations / polling, because YouTube injects shelves asynchronously

## SPA resilience

YouTube client-side routing is covered by:

- `yt-navigate-finish` and `yt-page-data-updated` document events
- Wrapped `history.pushState` / `replaceState` + `popstate`
- Interval polling of `location.href` (~800ms) as a safety net
- `MutationObserver` on `document.documentElement` for shelf insertion

## i18n

`default_locale` is `en`. Messages live under `_locales/<lang>/messages.json`. The content script calls `chrome.i18n.getMessage` when building the overlay; English fallbacks exist if the API is unavailable.

## Out of scope modules (v1)

- Background / service worker
- `chrome.storage` / options page
- Native messaging
- Safari/iOS extension target
