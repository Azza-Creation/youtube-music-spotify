import {
  isFullscreen,
  isLyricsOpen,
  toggleFullscreen,
  toggleLyrics,
} from './state';

import { selectors } from '../selectors';

const LYRICS_BUTTON_ID = 'sp-lyrics-button';
const FULLSCREEN_BUTTON_ID = 'sp-fullscreen-button';

// Microphone icon (Spotify-style "Lyrics" button).
const MIC_ICON = `
<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
  <path fill="currentColor" d="M13.4 2.6a6 6 0 0 0-4.9 9.5L2.8 18.9a1.5 1.5 0 0 0 .1 2.1l.1.1a1.5 1.5 0 0 0 2.1.1l6.8-5.7A6 6 0 1 0 13.4 2.6Zm0 1.9a4.1 4.1 0 1 1 0 8.2 4.1 4.1 0 0 1 0-8.2ZM9.4 13.4l1.2 1.2-6.1 5.1-.2-.2 5.1-6.1Z"/>
</svg>`;

const ENTER_FS_ICON = `
<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
  <path fill="currentColor" d="M4 9V4h5v2H6v3H4Zm11-5h5v5h-2V6h-3V4ZM6 15v3h3v2H4v-5h2Zm12 3v-3h2v5h-5v-2h3Z"/>
</svg>`;

const EXIT_FS_ICON = `
<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
  <path fill="currentColor" d="M9 4v5H4V7h3V4h2Zm6 0h2v3h3v2h-5V4ZM4 15h5v5H7v-3H4v-2Zm11 0h5v2h-3v3h-2v-5Z"/>
</svg>`;

/** Insert the lyrics button into the player bar (idempotent). */
export const ensureLyricsButton = () => {
  if (document.getElementById(LYRICS_BUTTON_ID)) return;
  const host = document.querySelector<HTMLElement>(selectors.playerBarRight);
  if (!host) return;

  const button = document.createElement('button');
  button.id = LYRICS_BUTTON_ID;
  button.className = 'sp-player-button';
  button.title = 'Lyrics (Ctrl+L)';
  button.type = 'button';
  button.setAttribute('aria-label', 'Lyrics');
  button.innerHTML = MIC_ICON;
  button.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleLyrics();
  });
  host.prepend(button);
  syncLyricsButton();
};

/** Insert the True Fullscreen toggle button into the player bar (idempotent). */
export const ensureFullscreenButton = () => {
  if (document.getElementById(FULLSCREEN_BUTTON_ID)) return;
  const host = document.querySelector<HTMLElement>(selectors.playerBarRight);
  if (!host) return;

  const button = document.createElement('button');
  button.id = FULLSCREEN_BUTTON_ID;
  button.className = 'sp-player-button';
  button.title = 'Fullscreen (F11)';
  button.type = 'button';
  button.setAttribute('aria-label', 'Toggle fullscreen');
  button.innerHTML = ENTER_FS_ICON;
  button.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleFullscreen();
  });
  host.append(button);
  syncFullscreenButton();
};

export const syncLyricsButton = () => {
  const button = document.getElementById(LYRICS_BUTTON_ID);
  button?.classList.toggle('active', isLyricsOpen());
  button?.setAttribute('aria-pressed', String(isLyricsOpen()));
};

export const syncFullscreenButton = () => {
  const button = document.getElementById(FULLSCREEN_BUTTON_ID);
  if (!button) return;
  const fs = isFullscreen();
  button.classList.toggle('active', fs);
  button.setAttribute('aria-pressed', String(fs));
  button.title = fs ? 'Exit fullscreen (F11 / Esc)' : 'Fullscreen (F11)';
  button.innerHTML = fs ? EXIT_FS_ICON : ENTER_FS_ICON;
};

export const removeLyricsButton = () => {
  document.getElementById(LYRICS_BUTTON_ID)?.remove();
};

export const removeFullscreenButton = () => {
  document.getElementById(FULLSCREEN_BUTTON_ID)?.remove();
};
