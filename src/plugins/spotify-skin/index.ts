import { t } from '@/i18n';
import { createPlugin } from '@/utils';

import { backend } from './backend';
import { onMenu } from './menu';
import { renderer } from './renderer';
import layoutStyle from './styles/layout.css?inline';
import lyricsStyle from './styles/lyrics.css?inline';
import paletteStyle from './styles/palette.css?inline';
import playerBarStyle from './styles/player-bar.css?inline';
import windowStyle from './styles/window.css?inline';
import { defaultSpotifySkinConfig, type SpotifySkinConfig } from './types';

export default createPlugin<
  typeof backend,
  unknown,
  typeof renderer,
  SpotifySkinConfig
>({
  name: () => t('plugins.spotify-skin.name'),
  description: () => t('plugins.spotify-skin.description'),
  addedVersion: '3.12.x',
  restartNeeded: false,
  config: defaultSpotifySkinConfig,
  stylesheets: [
    paletteStyle,
    layoutStyle,
    playerBarStyle,
    lyricsStyle,
    windowStyle,
  ],
  menu: onMenu,
  backend,
  renderer,
});
