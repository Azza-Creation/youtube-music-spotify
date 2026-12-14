export type SpotifySkinConfig = {
  enabled: boolean;
  /** Apply the Windows 11 Mica material behind the app. */
  mica: boolean;
  /** Accent color used for progress bars, active states, etc. */
  accent: string;
  /** Enable the fullscreen Spotify-style synced lyrics view. */
  fullscreenLyrics: boolean;
};

export const accentPresets = {
  green: '#1ed760',
  blue: '#4c8dff',
  pink: '#ff4f9a',
  orange: '#ff8a3d',
  purple: '#a970ff',
} as const;

export type AccentPreset = keyof typeof accentPresets;

export const defaultSpotifySkinConfig: SpotifySkinConfig = {
  enabled: true,
  mica: true,
  accent: accentPresets.green,
  fullscreenLyrics: true,
};
