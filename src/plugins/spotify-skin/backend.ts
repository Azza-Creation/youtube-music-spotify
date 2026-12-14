import is from 'electron-is';

import { isEnabled } from '@/config/plugins';
import { createBackend } from '@/utils';

import type { SpotifySkinConfig } from './types';
import type { BackendContext } from '@/types/contexts';
import type { BrowserWindow } from 'electron';

const applyMica = async (window: BrowserWindow, enabled: boolean) => {
  if (!is.windows()) return;

  // Don't fight the "Transparent Player" plugin if the user enabled it.
  if (await isEnabled('transparent-player')) return;

  if (enabled) {
    window.setBackgroundMaterial('mica');
    // Fully transparent so the Mica material shows through the page.
    window.setBackgroundColor('#00000000');
  } else {
    window.setBackgroundMaterial('none');
    window.setBackgroundColor('#000000');
  }
};

export const backend = createBackend<
  {
    window: BrowserWindow | null;
    cleanupListeners?: () => void;
  },
  SpotifySkinConfig
>({
  window: null,
  async start({ window, getConfig, ipc }: BackendContext<SpotifySkinConfig>) {
    this.window = window;
    const config = await getConfig();
    await applyMica(window, config.mica);

    ipc.handle('spotify-skin:window-close', () => window.close());
    ipc.handle('spotify-skin:window-minimize', () => window.minimize());
    ipc.handle('spotify-skin:window-maximize-toggle', () => {
      if (window.isFullScreen()) {
        window.setFullScreen(false);
        return false;
      }
      if (window.isMaximized()) {
        window.unmaximize();
        return false;
      }
      window.maximize();
      return true;
    });
    ipc.handle('spotify-skin:window-is-fullscreen', () =>
      window.isFullScreen(),
    );
    ipc.handle('spotify-skin:window-toggle-fullscreen', () => {
      const next = !window.isFullScreen();
      window.setFullScreen(next);
      return next;
    });
    ipc.handle('spotify-skin:window-set-fullscreen', (next: boolean) => {
      window.setFullScreen(Boolean(next));
      return window.isFullScreen();
    });

    const onEnterFs = () => ipc.send('spotify-skin:fullscreen-changed', true);
    const onLeaveFs = () => ipc.send('spotify-skin:fullscreen-changed', false);
    const onFocus = () => ipc.send('spotify-skin:focus-changed', true);
    const onBlur = () => ipc.send('spotify-skin:focus-changed', false);

    window.on('enter-full-screen', onEnterFs);
    window.on('leave-full-screen', onLeaveFs);
    window.on('focus', onFocus);
    window.on('blur', onBlur);

    this.cleanupListeners = () => {
      window.off('enter-full-screen', onEnterFs);
      window.off('leave-full-screen', onLeaveFs);
      window.off('focus', onFocus);
      window.off('blur', onBlur);
      ipc.removeHandler('spotify-skin:window-close');
      ipc.removeHandler('spotify-skin:window-minimize');
      ipc.removeHandler('spotify-skin:window-maximize-toggle');
      ipc.removeHandler('spotify-skin:window-is-fullscreen');
      ipc.removeHandler('spotify-skin:window-toggle-fullscreen');
      ipc.removeHandler('spotify-skin:window-set-fullscreen');
    };
  },
  async onConfigChange(newConfig) {
    if (!this.window) return;
    await applyMica(this.window, newConfig.mica);
  },
  async stop({ window }) {
    this.cleanupListeners?.();
    this.cleanupListeners = undefined;
    await applyMica(window, false);
    this.window = null;
  },
});
