import { render } from 'solid-js/web';

import { getSongInfo } from '@/providers/song-info-front';
import { createRenderer } from '@/utils';

import { ensureLyricsButton, removeLyricsButton } from './lyrics/button';
import { FullscreenLyrics } from './lyrics/FullscreenLyrics';
import {
  setLyricsOpen,
  setLyricsPluginEnabled,
  setNowPlaying,
  setPlayerApi,
  toggleLyrics,
} from './lyrics/state';
import { GUIDE_COLLAPSED_ATTR, selectors } from './selectors';

import type { SpotifySkinConfig } from './types';
import type { SongInfo } from '@/providers/song-info';
import type { RendererContext } from '@/types/contexts';
import type { MusicPlayer } from '@/types/music-player';

const isWindows = () => navigator.userAgent.includes('Windows');

const updateNowPlaying = (info: Partial<SongInfo> | undefined) => {
  if (!info?.videoId) return;
  setNowPlaying({
    title: info.title ?? '',
    artist: info.artist ?? '',
    album: info.album,
    imageSrc: info.imageSrc,
    videoId: info.videoId,
  });
};

/** Make sure the wide left sidebar (the "guide") is open, like Spotify's. */
const openGuide = () => {
  const app = document.querySelector(selectors.app);
  if (!app || !app.hasAttribute(GUIDE_COLLAPSED_ATTR)) return;
  document.querySelector<HTMLElement>(selectors.guideButton)?.click();
};

export const renderer = createRenderer<
  {
    config: SpotifySkinConfig | null;
    disposeOverlay?: () => void;
    overlayHost?: HTMLElement;
    observer?: MutationObserver;
    onKeyDown?: (e: KeyboardEvent) => void;
    boundVideo?: HTMLVideoElement | null;
    onPlayStateChange?: () => void;
    applyConfig: (config: SpotifySkinConfig) => Promise<void>;
    bindPlaybackState: () => void;
    mountOverlay: () => void;
    unmountOverlay: () => void;
  },
  SpotifySkinConfig
>({
  config: null,

  async start(ctx: RendererContext<SpotifySkinConfig>) {
    document.body.classList.add('spotify-skin', 'sp-paused');
    await this.applyConfig(await ctx.getConfig());

    updateNowPlaying(getSongInfo());
    ctx.ipc.on('peard:update-song-info', (info: SongInfo) =>
      updateNowPlaying(info),
    );

    setLyricsPluginEnabled(
      await window.mainConfig.plugins.isEnabled('synced-lyrics'),
    );

    this.onKeyDown = (e: KeyboardEvent) => {
      if (!this.config?.fullscreenLyrics) return;
      if (
        e.ctrlKey &&
        !e.shiftKey &&
        !e.altKey &&
        e.key.toLowerCase() === 'l'
      ) {
        e.preventDefault();
        toggleLyrics();
      }
    };
    document.addEventListener('keydown', this.onKeyDown, true);
  },

  onPlayerApiReady(api: MusicPlayer) {
    setPlayerApi(api);
    openGuide();
    this.bindPlaybackState();
    api.addEventListener('videodatachange', () => this.bindPlaybackState());

    if (this.config?.fullscreenLyrics) ensureLyricsButton();

    // YouTube Music sometimes re-renders the player bar; re-insert our
    // button when that happens and keep its "active" state in sync.
    const playerBar = document.querySelector(selectors.playerBar);
    if (playerBar) {
      this.observer?.disconnect();
      this.observer = new MutationObserver(() => {
        if (this.config?.fullscreenLyrics) ensureLyricsButton();
        this.bindPlaybackState();
      });
      this.observer.observe(playerBar, { childList: true, subtree: true });
    }
  },

  bindPlaybackState() {
    const video = document.querySelector<HTMLVideoElement>(selectors.video);
    if (!video) return;

    const sync = () => {
      const playing = !video.paused && !video.ended;
      document.body.classList.toggle('sp-playing', playing);
      document.body.classList.toggle('sp-paused', !playing);
    };

    if (this.boundVideo !== video) {
      if (this.boundVideo && this.onPlayStateChange) {
        this.boundVideo.removeEventListener('play', this.onPlayStateChange);
        this.boundVideo.removeEventListener('pause', this.onPlayStateChange);
        this.boundVideo.removeEventListener('ended', this.onPlayStateChange);
        this.boundVideo.removeEventListener('playing', this.onPlayStateChange);
      }
      this.boundVideo = video;
      this.onPlayStateChange = sync;
      video.addEventListener('play', sync);
      video.addEventListener('pause', sync);
      video.addEventListener('ended', sync);
      video.addEventListener('playing', sync);
    }

    sync();
  },

  async onConfigChange(newConfig) {
    await this.applyConfig(newConfig);
  },

  async applyConfig(config: SpotifySkinConfig) {
    this.config = config;
    const root = document.documentElement;
    root.style.setProperty('--sp-user-accent', config.accent);

    const transparentPlayer =
      await window.mainConfig.plugins.isEnabled('transparent-player');
    document.body.classList.toggle(
      'sp-mica',
      config.mica && isWindows() && !transparentPlayer,
    );

    if (config.fullscreenLyrics) {
      this.mountOverlay();
      ensureLyricsButton();
    } else {
      this.unmountOverlay();
    }
  },

  mountOverlay() {
    if (this.overlayHost) return;
    this.overlayHost = document.createElement('div');
    this.overlayHost.id = 'sp-lyrics-host';
    document.body.appendChild(this.overlayHost);
    this.disposeOverlay = render(() => <FullscreenLyrics />, this.overlayHost);
  },

  unmountOverlay() {
    setLyricsOpen(false);
    removeLyricsButton();
    this.disposeOverlay?.();
    this.disposeOverlay = undefined;
    this.overlayHost?.remove();
    this.overlayHost = undefined;
  },

  stop() {
    this.unmountOverlay();
    this.observer?.disconnect();
    if (this.boundVideo && this.onPlayStateChange) {
      this.boundVideo.removeEventListener('play', this.onPlayStateChange);
      this.boundVideo.removeEventListener('pause', this.onPlayStateChange);
      this.boundVideo.removeEventListener('ended', this.onPlayStateChange);
      this.boundVideo.removeEventListener('playing', this.onPlayStateChange);
      this.boundVideo = null;
    }
    if (this.onKeyDown) {
      document.removeEventListener('keydown', this.onKeyDown, true);
    }
    document.body.classList.remove(
      'spotify-skin',
      'sp-mica',
      'sp-lyrics-open',
      'sp-playing',
      'sp-paused',
    );
    document.documentElement.style.removeProperty('--sp-user-accent');
    setPlayerApi(null);
  },
});
