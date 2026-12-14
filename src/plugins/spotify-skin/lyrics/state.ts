import { createSignal } from 'solid-js';

import type { SongInfo } from '@/providers/song-info';
import type { MusicPlayer } from '@/types/music-player';

export type NowPlaying = Pick<
  SongInfo,
  'title' | 'artist' | 'album' | 'imageSrc' | 'videoId'
>;

export const [isLyricsOpen, setLyricsOpen] = createSignal(false);
export const [isFullscreen, setIsFullscreen] = createSignal(false);
export const [nowPlaying, setNowPlaying] = createSignal<NowPlaying | null>(
  null,
);
export const [playerApi, setPlayerApi] = createSignal<MusicPlayer | null>(null);
/** Whether the Synced Lyrics plugin (our lyrics source) is enabled. */
export const [lyricsPluginEnabled, setLyricsPluginEnabled] = createSignal(true);

export const toggleLyrics = () => setLyricsOpen((open) => !open);

let ipcInvoke:
  | ((channel: string, ...args: unknown[]) => Promise<unknown>)
  | null = null;

export const bindWindowIpc = (
  invoke: ((channel: string, ...args: unknown[]) => Promise<unknown>) | null,
) => {
  ipcInvoke = invoke;
};

export const toggleFullscreen = async () => {
  if (!ipcInvoke) return;
  const next = (await ipcInvoke(
    'spotify-skin:window-toggle-fullscreen',
  )) as boolean;
  setIsFullscreen(Boolean(next));
};

export const exitFullscreen = async () => {
  if (!ipcInvoke || !isFullscreen()) return;
  await ipcInvoke('spotify-skin:window-set-fullscreen', false);
  setIsFullscreen(false);
};

export const closeWindow = () => ipcInvoke?.('spotify-skin:window-close');
export const minimizeWindow = () => ipcInvoke?.('spotify-skin:window-minimize');
export const toggleMaximizeWindow = () =>
  ipcInvoke?.('spotify-skin:window-maximize-toggle');

/** Seek playback, preferring the YouTube player API over the raw <video>. */
export const seekToMs = (ms: number) => {
  const seconds = Math.max(0, ms / 1000);
  const api = playerApi();
  if (api) {
    api.seekTo(seconds);
    return;
  }
  const video = document.querySelector<HTMLVideoElement>('video');
  if (video) video.currentTime = seconds;
};
