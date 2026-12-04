// https://vitepress.dev/guide/custom-theme
import { h } from 'vue'
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import './custom.css'

import RegisterSW from './components/RegisterSW.vue'
import JumpToProcedure from './components/JumpToProcedure.vue'
import ContinueReading from './components/ContinueReading.vue'
import PinoutPanel from './components/PinoutPanel.vue'

import Screenshot from './components/Screenshot.vue'

export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'home-hero-actions-after': () => h(ContinueReading, { lab: 'encs5101', mode: 'card' }),
      'doc-before': () => h(JumpToProcedure),
      'layout-bottom': () => [
        h(RegisterSW),
        h(ContinueReading, { lab: 'encs5101', mode: 'track' }),
        // The official Arduino pinout (CC BY-SA), not top/bottom drawings: see setup/pinout.md
        h(PinoutPanel, {
          boards: [{ key: 'mega', label: 'Arduino Mega 2560' }],
          views: [
            { key: 'headers', label: 'Headers', hint: 'every header but the double one, USB at the top.' },
            { key: 'd22-d53', label: 'Pins 22–53', hint: 'the double header at the end of the board.' },
          ],
          ext: 'webp',
          width: 2400,
        }),
      ],
    })
  },
  enhanceApp({ app }) {
    app.component('Screenshot', Screenshot)
  },
} satisfies Theme
