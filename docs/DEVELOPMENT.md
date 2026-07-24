# Development

## Prerequisites

- A Chromium desktop browser (Chrome, Edge, or Brave), or Kiwi/Lemur on Android
- This repository checked out locally (desktop) or copied/ZIP’d onto the device (Android)

No Node.js, package manager, or build step is required for v1.

## Load unpacked (desktop)

1. Open `chrome://extensions` (or Edge/Brave equivalent).
2. Enable **Developer mode**.
3. **Load unpacked** → select the repository root (contains `manifest.json`).
4. Pin the extension if you want the action icon visible (informational only; no settings).

After code changes, click **Reload** on the extension card, then hard-refresh the YouTube tab.

## Project layout

```
manifest.json
src/content/shorts-blocker.js
src/content/shorts-blocker.css
_locales/en/messages.json
_locales/it/messages.json
icons/
docs/
AGENTS.md
README.md
```

## Manual test checklist

### Shorts player

- [ ] Open a Short via URL `https://www.youtube.com/shorts/<id>` — video plays
- [ ] Mouse wheel down/up → overlay appears (no next Short); visible Short pauses
- [ ] Arrow Down / Arrow Up → overlay; video stays paused while overlay is open
- [ ] On a touch device or DevTools device mode, vertical swipe → overlay; video pauses
- [ ] Overlay button → lands on YouTube home
- [ ] Next/previous Short UI controls are hidden or non-functional
- [ ] While overlay is visible, YouTube does not resume the Short under the overlay

### Shelves

- [ ] YouTube home: Shorts shelf not visible
- [ ] Search results / channel pages: Shorts rails hidden when present
- [ ] After scrolling the home feed (lazy load), shelves stay hidden

### SPA / navigation

- [ ] Home → open Short → overlay path works
- [ ] From overlay go home → open another Short → lock resets to the new Short
- [ ] Browser back/forward does not leave a stuck overlay on non-Shorts pages

### i18n

- [ ] Browser UI language English → overlay strings in English
- [ ] Browser UI language Italian → overlay strings in Italian  
  (Chrome: Settings → Languages; may require restarting the browser)

## Adding a language

1. Create `_locales/<code>/messages.json` mirroring the English keys.
2. Translate `message` values; keep `description` for translators/agents.
3. No manifest change needed beyond existing `default_locale`.
4. Reload the extension and verify with the browser language set to that locale.

## Updating YouTube selectors

YouTube markup drifts. When shelves or the player stop responding:

1. Inspect the live DOM for the Shorts shelf / reel container.
2. Update CSS in `shorts-blocker.css` and the selector list in `hideShortsShelves()`.
3. Prefer attributes and custom element names over generated class hashes.
4. Document non-obvious selectors with a short comment in JS.

## Packaging notes

For sideload on Android browsers that prefer a ZIP: zip the repository **contents** so `manifest.json` is at the archive root (do not nest an extra parent folder unless the browser expects it).

## Related docs

- Product install guide: [../README.md](../README.md)
- Agent constraints: [../AGENTS.md](../AGENTS.md)
- Runtime design: [ARCHITECTURE.md](ARCHITECTURE.md)
