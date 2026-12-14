import {
  createEffect,
  createMemo,
  createSignal,
  For,
  Match,
  on,
  onCleanup,
  Show,
  Switch,
} from 'solid-js';

import { ProviderNames } from '@/plugins/synced-lyrics/providers';
import { lyricsStore } from '@/plugins/synced-lyrics/renderer/store';

import { findActiveLine } from './active-line';
import { syncLyricsButton } from './button';
import {
  exitFullscreen,
  isFullscreen,
  isLyricsOpen,
  lyricsPluginEnabled,
  nowPlaying,
  seekToMs,
  setLyricsOpen,
  toggleFullscreen,
} from './state';

import type { LineLyrics } from '@/plugins/synced-lyrics/types';

/** Highlight lines slightly early, like Spotify, so they don't feel late. */
const LEAD_MS = 150;
/** After the user scrolls manually, pause auto-scroll for this long. */
const USER_SCROLL_GRACE_MS = 3000;

/** Synced providers in order of preference (LRCLIB first). */
const SYNCED_ORDER = [
  ProviderNames.LRCLib,
  ProviderNames.YTMusic,
  ProviderNames.LyricsGenius,
];
/** Plain-lyrics providers in order of preference. */
const PLAIN_ORDER = [
  ProviderNames.LRCLib,
  ProviderNames.YTMusic,
  ProviderNames.LyricsGenius,
];

type Resolved =
  | { kind: 'loading' }
  | { kind: 'synced'; lines: LineLyrics[]; source: string }
  | { kind: 'plain'; lines: string[]; source: string }
  | { kind: 'none' };

const resolveLyrics = (): Resolved => {
  const all = lyricsStore.lyrics;

  for (const name of SYNCED_ORDER) {
    const lines = all[name]?.data?.lines;
    if (lines?.length) return { kind: 'synced', lines, source: name };
  }

  // Wait for every provider before falling back to plain lyrics, so a slow
  // synced result from LRCLIB still wins over a fast plain one.
  const stillFetching = Object.values(all).some((p) => p.state === 'fetching');
  if (stillFetching) return { kind: 'loading' };

  for (const name of PLAIN_ORDER) {
    const text = all[name]?.data?.lyrics;
    if (text?.trim()) {
      const lines = text.split('\n').map((l) => l.trimEnd());
      return { kind: 'plain', lines, source: name };
    }
  }

  return { kind: 'none' };
};

export const FullscreenLyrics = () => {
  const lyrics = createMemo(resolveLyrics);
  const [timeMs, setTimeMs] = createSignal(0);

  // requestAnimationFrame clock (only while the overlay is open).
  createEffect(() => {
    if (!isLyricsOpen()) return;
    let frame = 0;
    const tick = () => {
      const video = document.querySelector<HTMLVideoElement>('video');
      if (video) {
        const currentMs = video.currentTime * 1000;
        setTimeMs(currentMs + LEAD_MS);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    onCleanup(() => cancelAnimationFrame(frame));
  });

  const activeIndex = createMemo(() => {
    const current = lyrics();
    if (current.kind !== 'synced') return -1;
    return findActiveLine(current.lines, timeMs());
  });

  // Auto-scroll the active line to the vertical center.
  let scroller: HTMLDivElement | undefined;
  let lastUserScroll = 0;
  let browseTimer: number | undefined;
  const [isBrowsing, setIsBrowsing] = createSignal(false);

  const markUserScroll = () => {
    lastUserScroll = Date.now();
    setIsBrowsing(true);
    window.clearTimeout(browseTimer);
    browseTimer = window.setTimeout(() => {
      setIsBrowsing(false);
    }, USER_SCROLL_GRACE_MS);
  };
  onCleanup(() => window.clearTimeout(browseTimer));

  const scrollToActive = (behavior: ScrollBehavior) => {
    if (!scroller) return;
    const idx = Math.max(0, activeIndex());
    const el = scroller.querySelector<HTMLElement>(`[data-line="${idx}"]`);
    if (!el) return;
    // Scroll only the lyrics scroller itself (never outer containers/overlay).
    const scrollerRect = scroller.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    const halfScroller = scroller.clientHeight / 2;
    const halfLine = elRect.height / 2;
    const targetTop =
      scroller.scrollTop +
      (elRect.top - scrollerRect.top) -
      halfScroller +
      halfLine;
    scroller.scrollTo({
      top: Math.max(0, targetTop),
      behavior,
    });
  };

  createEffect(
    on([activeIndex, isLyricsOpen], ([, open]) => {
      if (!open) return;
      if (Date.now() - lastUserScroll < USER_SCROLL_GRACE_MS) return;
      scrollToActive('smooth');
    }),
  );

  // Jump (no animation) when opening or when the track changes.
  createEffect(
    on([isLyricsOpen, () => nowPlaying()?.videoId, lyrics], ([open]) => {
      if (!open) return;
      lastUserScroll = 0;
      setIsBrowsing(false);
      window.clearTimeout(browseTimer);
      if (scroller) scroller.scrollTop = 0;
      queueMicrotask(() => scrollToActive('instant'));
    }),
  );

  // Esc exits True Fullscreen first if active, otherwise closes lyrics.
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'Escape') return;
    if (isFullscreen()) {
      exitFullscreen();
      return;
    }
    if (isLyricsOpen()) setLyricsOpen(false);
  };
  document.addEventListener('keydown', onKey);
  onCleanup(() => document.removeEventListener('keydown', onKey));

  // Toggle a body class so the CSS can lift the player bar above the overlay.
  createEffect(() => {
    document.body.classList.toggle('sp-lyrics-open', isLyricsOpen());
    syncLyricsButton();
  });
  onCleanup(() => document.body.classList.remove('sp-lyrics-open'));

  return (
    <div
      aria-hidden={!isLyricsOpen()}
      classList={{ open: isLyricsOpen() }}
      id="sp-lyrics-overlay"
    >
      <div
        class="sp-lyrics-bg"
        style={{
          'background-image': nowPlaying()?.imageSrc
            ? `url("${nowPlaying()!.imageSrc}")`
            : 'none',
        }}
      />
      <div class="sp-lyrics-shade" />

      <header class="sp-lyrics-header">
        <Show when={nowPlaying()?.imageSrc}>
          <img alt="" class="sp-lyrics-art" src={nowPlaying()!.imageSrc!} />
        </Show>
        <div class="sp-lyrics-meta">
          <div class="sp-lyrics-title">{nowPlaying()?.title ?? ''}</div>
          <div class="sp-lyrics-artist">{nowPlaying()?.artist ?? ''}</div>
        </div>
        <div class="sp-lyrics-actions">
          <button
            aria-label={isFullscreen() ? 'Exit fullscreen' : 'Fullscreen'}
            aria-pressed={isFullscreen()}
            class="sp-lyrics-action"
            classList={{ active: isFullscreen() }}
            onClick={(e) => {
              e.stopPropagation();
              toggleFullscreen();
            }}
            title={
              isFullscreen() ? 'Exit fullscreen (F11)' : 'Fullscreen (F11)'
            }
            type="button"
          >
            <Show
              fallback={
                <svg
                  aria-hidden="true"
                  height="20"
                  viewBox="0 0 24 24"
                  width="20"
                >
                  <path
                    d="M4 9V4h5v2H6v3H4Zm11-5h5v5h-2V6h-3V4ZM6 15v3h3v2H4v-5h2Zm12 3v-3h2v5h-5v-2h3Z"
                    fill="currentColor"
                  />
                </svg>
              }
              when={isFullscreen()}
            >
              <svg
                aria-hidden="true"
                height="20"
                viewBox="0 0 24 24"
                width="20"
              >
                <path
                  d="M9 4v5H4V7h3V4h2Zm6 0h2v3h3v2h-5V4ZM4 15h5v5H7v-3H4v-2Zm11 0h5v2h-3v3h-2v-5Z"
                  fill="currentColor"
                />
              </svg>
            </Show>
          </button>
          <button
            aria-label="Close lyrics"
            class="sp-lyrics-close"
            onClick={(e) => {
              e.stopPropagation();
              setLyricsOpen(false);
            }}
            title="Close lyrics (Esc)"
            type="button"
          >
            <svg aria-hidden="true" height="22" viewBox="0 0 24 24" width="22">
              <path
                d="M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4 17.6 5 12 10.6z"
                fill="currentColor"
              />
            </svg>
          </button>
        </div>
      </header>

      <div
        class="sp-lyrics-scroller"
        onPointerDown={(e) => {
          // Dragging the scrollbar counts as manual scrolling.
          if (e.target === scroller) markUserScroll();
        }}
        onTouchMove={markUserScroll}
        onWheel={markUserScroll}
        ref={(el) => {
          scroller = el;
        }}
      >
        <Switch>
          <Match when={!lyricsPluginEnabled()}>
            <p class="sp-lyrics-status">
              Turn on the “Synced Lyrics” plugin (Plugins menu) and restart the
              app to see lyrics here.
            </p>
          </Match>
          <Match when={lyrics().kind === 'loading'}>
            <p class="sp-lyrics-status">Looking for lyrics…</p>
          </Match>
          <Match when={lyrics().kind === 'none'}>
            <p class="sp-lyrics-status">No lyrics available for this song.</p>
          </Match>
          <Match when={lyrics().kind === 'synced'}>
            <div
              class="sp-lyrics-lines synced"
              classList={{ browsing: isBrowsing() }}
            >
              <For
                each={(lyrics() as Extract<Resolved, { kind: 'synced' }>).lines}
              >
                {(line, i) => {
                  const distance = () => {
                    const active = activeIndex();
                    const raw = active < 0 ? i() + 1 : Math.abs(i() - active);
                    return Math.min(raw, 4);
                  };
                  return (
                    <p
                      class="sp-line"
                      classList={{
                        active: i() === activeIndex(),
                        past: i() < activeIndex(),
                      }}
                      data-dist={distance()}
                      data-line={i()}
                      onClick={() => {
                        lastUserScroll = 0;
                        setIsBrowsing(false);
                        window.clearTimeout(browseTimer);
                        seekToMs(line.timeInMs);
                      }}
                    >
                      {line.text.trim() || '♪'}
                    </p>
                  );
                }}
              </For>
            </div>
          </Match>
          <Match when={lyrics().kind === 'plain'}>
            <div class="sp-lyrics-lines plain">
              <For
                each={(lyrics() as Extract<Resolved, { kind: 'plain' }>).lines}
              >
                {(line) => <p class="sp-line">{line || '\u00a0'}</p>}
              </For>
              <p class="sp-lyrics-note">
                These lyrics aren't synced to the song yet.
              </p>
            </div>
          </Match>
        </Switch>
        <Show
          when={
            lyricsPluginEnabled() &&
            (lyrics().kind === 'synced' || lyrics().kind === 'plain')
          }
        >
          <p class="sp-lyrics-source">
            Lyrics provided by{' '}
            {(lyrics() as { source: string }).source === 'LRCLib'
              ? 'LRCLIB'
              : (lyrics() as { source: string }).source}
          </p>
        </Show>
      </div>
    </div>
  );
};
