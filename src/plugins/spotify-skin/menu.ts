import is from 'electron-is';

import { t } from '@/i18n';

import {
  accentPresets,
  type AccentPreset,
  type SpotifySkinConfig,
} from './types';

import type { MenuTemplate } from '@/menu';
import type { MenuContext } from '@/types/contexts';

export const onMenu = async ({
  getConfig,
  setConfig,
}: MenuContext<SpotifySkinConfig>): Promise<MenuTemplate> => {
  const config = await getConfig();

  const menu: MenuTemplate = [
    {
      label: t('plugins.spotify-skin.menu.fullscreen-lyrics'),
      type: 'checkbox',
      checked: config.fullscreenLyrics,
      click(item) {
        setConfig({ fullscreenLyrics: item.checked });
      },
    },
    {
      label: t('plugins.spotify-skin.menu.accent.label'),
      submenu: (Object.keys(accentPresets) as AccentPreset[]).map((key) => ({
        label: t(`plugins.spotify-skin.menu.accent.submenu.${key}`),
        type: 'radio',
        checked: config.accent === accentPresets[key],
        click() {
          setConfig({ accent: accentPresets[key] });
        },
      })),
    },
  ];

  if (is.windows()) {
    menu.unshift({
      label: t('plugins.spotify-skin.menu.mica'),
      type: 'checkbox',
      checked: config.mica,
      click(item) {
        setConfig({ mica: item.checked });
      },
    });
  }

  return menu;
};
