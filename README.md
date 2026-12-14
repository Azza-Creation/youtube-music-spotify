<div align="center">

<img src="./assets/generated/icons/png/128x128.png" width="96" height="96" alt="App Logo" />

# YouTube Music — Spotify Skin for Windows 11

A custom Windows 11 fork of [**pear-devs/pear-desktop**](https://github.com/pear-devs/pear-desktop) *(formerly `th-ch/youtube-music`)* featuring a Spotify-inspired dark UI with pink accents, Windows 11 Mica, macOS-style window controls, Instagram-style centered synced lyrics, and a True Fullscreen mode with a transparent floating playback bar.

[![Upstream Repository](https://img.shields.io/badge/upstream-pear--devs%2Fpear--desktop-1db954?style=for-the-badge&logo=github)](https://github.com/pear-devs/pear-desktop)
[![License: MIT](https://img.shields.io/badge/license-MIT-ff4f9a?style=for-the-badge)](./license)

</div>

> [!NOTE]
> **Forked from [pear-devs/pear-desktop](https://github.com/pear-devs/pear-desktop)** (upstream `master` is preserved on the `master` branch and `upstream` remote). Almost all additions live inside the self-contained [`src/plugins/spotify-skin/`](./src/plugins/spotify-skin) plugin so pulling future upstream updates stays straightforward. Google continues to handle login, DRM, and audio streaming natively inside Electron's webview.

---

## What's Added in This Fork

### 1. Spotify-Style Dark UI & Pink Accent Theme
- **3-Panel Floating Card Layout:** Fixed rounded left sidebar (Home, Explore, Library, and your playlists), rounded main browse/queue panel with a pill-shaped search bar, mood filter pills, and hover play buttons.
- **Windows 11 Mica Backdrop:** Applies native Windows 11 Mica behind the floating dark panels (automatically yields if the upstream `transparent-player` plugin is enabled).
- **Pink-on-Dark Palette (Default):** Keeps all surfaces and panels dark while styling interactive controls, headings, card titles, sidebar indicators, progress bar, and volume rocker in pink — brightening to crisp **white** on hover or highlight.
- **State-Aware Play/Pause Button:** Dark circular button with a pink icon while paused; switches to a glowing pink circle while playing.
- **Customizable via Menu:** Open `≡ → Plugins → Spotify Skin` to toggle Mica, toggle fullscreen lyrics, pick from 5 accent presets (*Pink, Spotify green, Blue, Orange, Purple*), or disable the skin entirely to return to stock YouTube Music.

### 2. Responsive Spotify Bottom Playback Bar
- **Three-Column CSS Grid Layout:** Track artwork, title/artist, and like controls on the left; playback buttons, progress bar, and timestamp cleanly aligned in the center; lyrics, fullscreen, captions, repeat, shuffle, speaker + always-visible volume slider, and queue on the right.
- Scales cleanly from compact 1280px windows up to maximized ultrawide displays (2560px+) without overlapping controls.

### 3. Centered Instagram-Style Synced Lyrics
- **LRCLIB-First Fetching:** Reuses the upstream `synced-lyrics` plugin store with [LRCLIB](https://lrclib.net/) prioritized for time-synced `.lrc` lyrics, automatically falling back to YTMusic / LyricsGenius synced or plain lyrics.
- **Frame-Accurate Sync:** Uses a `requestAnimationFrame` clock reading the player's `<video>.currentTime` with binary-search active-line matching ([`active-line.ts`](./src/plugins/spotify-skin/lyrics/active-line.ts)).
- **Depth-of-Field Transitions:** Horizontally and vertically centered lyrics over blurred album artwork — the active singing line scales up in crisp white with a soft glow while lines before and after progressively fade, shrink, and softly blur by distance.
- **Click-to-Seek & Smooth Browsing:** Clicking any synced line seeks playback directly to that timestamp; manually scrolling or hovering temporarily relaxes the blur and pauses auto-scroll for 3 seconds so you can browse freely.

### 4. macOS-Style Window Controls & Compact Menu
- **No Windows Caption Bar:** Replaces Windows' native `— □ ×` overlay with classic **red / yellow / green** circular close, minimize, and maximize buttons in the top-left corner, complete with hover glyphs and unfocused dimming.
- **Compact `≡` Menu:** Tucks `Plugins / Options / View / Navigation / About` behind a single hamburger icon next to the 3 dots, leaving the rest of the top bar clean and draggable.

### 5. True Fullscreen Mode & Transparent Floating Bar
- **Edge-to-Edge Immersive View:** Toggle via the Fullscreen button in the player bar, the button in the lyrics header, or `F11`.
- Hides the window controls and top bar completely so the blurred album art and centered lyrics fill 100% of the monitor.
- Makes the bottom playback bar transparent so the album art, track details, playback buttons, progress bar, and volume controls float directly over the blurred background.

### 6. Windows 11 Defaults Enabled Out of the Box
Configured in [`src/config/defaults.ts`](./src/config/defaults.ts):
- `spotify-skin` enabled by default (Pink accent, Mica, fullscreen lyrics).
- `synced-lyrics` enabled by default (`LRCLib` preferred provider).
- `taskbar-mediacontrol` enabled by default (Windows taskbar hover prev / play / next buttons).
- System tray minimization + tray click play/pause enabled by default, alongside native Windows media keys & media flyout support.

---

## Shortcuts & Controls

| Shortcut / Control | Action |
| --- | --- |
| `Ctrl+L` or Microphone icon | Toggle fullscreen synced lyrics |
| `F11` or Fullscreen icon | Toggle True Fullscreen mode (transparent floating bottom bar) |
| `Esc` | Exit True Fullscreen first if active, otherwise close lyrics |
| Click any synced lyric line | Seek song to that line |
| `≡` (or `` ` ``) | Expand / collapse the app menu (`Plugins`, `Options`, `View`, …) |
| Red / Yellow / Green dots | Close (to tray when enabled) / Minimize / Maximize & Restore |

---

## Key Fork Files

```text
src/
├── index.ts                                  # Disables Windows titleBarOverlay when spotify-skin is active
├── config/defaults.ts                        # Enables Windows 11 defaults, tray, taskbar controls, lyrics & skin
├── i18n/resources/en.json                    # English labels for Spotify Skin plugin & menu
├── plugins/in-app-menu/renderer.tsx          # Starts in-app menu collapsed to compact ≡ when spotify-skin is active
└── plugins/spotify-skin/
    ├── index.ts                              # Plugin definition & stylesheet registration
    ├── backend.ts                            # Windows 11 Mica material & window/fullscreen IPC handlers
    ├── menu.ts                               # Plugins -> Spotify Skin menu options
    ├── renderer.tsx                          # Overlay/controls mounting, playback state tracking, shortcuts
    ├── selectors.ts                          # Centralized YouTube Music DOM selectors
    ├── types.ts                              # Plugin config & accent color presets
    ├── controls/
    │   └── WindowControls.tsx                # macOS-style red/yellow/green window buttons
    ├── lyrics/
    │   ├── FullscreenLyrics.tsx              # Centered Instagram-style lyrics overlay (Solid.js)
    │   ├── active-line.ts                    # Binary search timestamp -> active line index
    │   ├── active-line.test.ts               # Playwright unit tests for active-line lookup
    │   ├── button.ts                         # Player-bar lyrics & fullscreen buttons
    │   └── state.ts                          # Shared reactive state & window IPC helpers
    └── styles/
        ├── palette.css                       # Dark surfaces + pink accent tokens
        ├── layout.css                        # Spotify 3-panel layout, cards, chips & headings
        ├── player-bar.css                    # Responsive 3-column CSS Grid bottom playback bar
        ├── lyrics.css                        # Centered lyrics, distance blur/fade & header controls
        └── window.css                        # macOS traffic lights, drag regions & True Fullscreen mode
```

---

## Development & Building (Windows)

Requires **Node.js ≥ 22** and **pnpm ≥ 12**.

```bash
# Install dependencies
pnpm install --frozen-lockfile

# Run in development mode
pnpm dev

# Production bundle & preview
pnpm build
pnpm start

# Typecheck, lint plugin files, and run lyrics unit tests
pnpm typecheck
npx oxlint --type-aware src/plugins/spotify-skin
npx playwright test src/plugins/synced-lyrics/parsers/lrc.test.ts src/plugins/spotify-skin/lyrics/active-line.test.ts

# Package Windows x64 offline NSIS installer + portable .exe into ./pack/
npx electron-builder --win nsis:x64 portable:x64 -p never
```

### Syncing Upstream Updates

```bash
git fetch upstream
git checkout spotify-skin
git merge upstream/master
```

---

## Disclaimer & License

> [!IMPORTANT]
> **No Affiliation:** This project is an independent, unofficial fork of [pear-devs/pear-desktop](https://github.com/pear-devs/pear-desktop) and is not affiliated with, authorized by, or endorsed by Google LLC, YouTube, Spotify AB, or Apple Inc. All trademarks belong to their respective owners.

MIT License — based on [pear-devs/pear-desktop](https://github.com/pear-devs/pear-desktop) (see [`license`](./license)).
