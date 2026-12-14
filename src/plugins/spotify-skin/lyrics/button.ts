import { isLyricsOpen, toggleLyrics } from './state';

import { selectors } from '../selectors';

const BUTTON_ID = 'sp-lyrics-button';

// Microphone icon (Spotify-style "Lyrics" button).
const MIC_ICON = `
<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
  <path fill="currentColor" d="M13.4 2.6a6 6 0 0 0-4.9 9.5L2.8 18.9a1.5 1.5 0 0 0 .1 2.1l.1.1a1.5 1.5 0 0 0 2.1.1l6.8-5.7A6 6 0 1 0 13.4 2.6Zm0 1.9a4.1 4.1 0 1 1 0 8.2 4.1 4.1 0 0 1 0-8.2ZM9.4 13.4l1.2 1.2-6.1 5.1-.2-.2 5.1-6.1Z"/>
</svg>`;

/** Insert the lyrics button into the player bar (idempotent). */
export const ensureLyricsButton = () => {
  if (document.getElementById(BUTTON_ID)) return;
  const host = document.querySelector<HTMLElement>(selectors.playerBarRight);
  if (!host) return;

  const button = document.createElement('button');
  button.id = BUTTON_ID;
  button.className = 'sp-player-button';
  button.title = 'Lyrics (Ctrl+L)';
  button.setAttribute('aria-label', 'Lyrics');
  button.innerHTML = MIC_ICON;
  button.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleLyrics();
  });
  host.prepend(button);
  syncLyricsButton();
};

export const syncLyricsButton = () => {
  const button = document.getElementById(BUTTON_ID);
  button?.classList.toggle('active', isLyricsOpen());
  button?.setAttribute('aria-pressed', String(isLyricsOpen()));
};

export const removeLyricsButton = () => {
  document.getElementById(BUTTON_ID)?.remove();
};
