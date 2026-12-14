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
  { window: BrowserWindow | null },
  SpotifySkinConfig
>({
  window: null,
  async start({ window, getConfig }: BackendContext<SpotifySkinConfig>) {
    this.window = window;
    const config = await getConfig();
    await applyMica(window, config.mica);
  },
  async onConfigChange(newConfig) {
    if (!this.window) return;
    await applyMica(this.window, newConfig.mica);
  },
  async stop({ window }) {
    await applyMica(window, false);
    this.window = null;
  },
});
