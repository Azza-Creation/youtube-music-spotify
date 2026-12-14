import { createSignal } from 'solid-js';

import type { SongInfo } from '@/providers/song-info';
import type { MusicPlayer } from '@/types/music-player';

export type NowPlaying = Pick<
  SongInfo,
  'title' | 'artist' | 'album' | 'imageSrc' | 'videoId'
>;

export const [isLyricsOpen, setLyricsOpen] = createSignal(false);
export const [nowPlaying, setNowPlaying] = createSignal<NowPlaying | null>(
  null,
);
export const [playerApi, setPlayerApi] = createSignal<MusicPlayer | null>(null);

/** Whether the Synced Lyrics plugin (our lyrics source) is enabled. */
export const [lyricsPluginEnabled, setLyricsPluginEnabled] = createSignal(true);

export const toggleLyrics = () => setLyricsOpen((open) => !open);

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
