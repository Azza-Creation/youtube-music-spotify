/**
 * Every YouTube Music DOM selector used by the Spotify skin lives here, so
 * that when Google changes the web app markup there is one place to fix.
 * (The CSS files reference the same element names.)
 */
export const selectors = {
  app: 'ytmusic-app',
  layout: 'ytmusic-app-layout#layout',
  navBar: 'ytmusic-nav-bar',
  guideButton: 'ytmusic-nav-bar #guide-button',
  guideWrapper: '#guide-wrapper',
  playerBar: 'ytmusic-player-bar',
  playerBarRight: 'ytmusic-player-bar .right-controls-buttons',
  video: 'video',
} as const;

/** Attribute set on ytmusic-app when the sidebar (guide) is collapsed. */
export const GUIDE_COLLAPSED_ATTR = 'guide-collapsed';
