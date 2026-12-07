// https://vitepress.dev/guide/custom-theme
import { h } from 'vue'
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import './custom.css'

import RegisterSW from './components/RegisterSW.vue'
import JumpToProcedure from './components/JumpToProcedure.vue'
import ContinueReading from './components/ContinueReading.vue'
import ExperimentIndex from './components/ExperimentIndex.vue'
import PinoutPanel from './components/PinoutPanel.vue'

import Screenshot from './components/Screenshot.vue'

import SiteFooter from './components/SiteFooter.vue'
import HomeSections from './components/HomeSections.vue'
import { data as counts } from './counts.data'

// The home page's section strip (counts from the pages) and the footer (home page only)
const sections = [
  { title: 'Experiments', meta: `${counts.experiments} experiments`, text: 'ARM assembly, Arduino GPIO and motors, AVR assembly, timers, interrupts, ADC, serial and LabVIEW.', href: '/experiments/' },
  { title: 'Setup', meta: `${counts.setup} tools`, text: 'Keil, the Arduino IDE and LabVIEW, each on its own page, and which experiments need it.', href: '/setup/' },
  { title: 'Board pinout', meta: 'Arduino Mega 2560', text: 'The official pinout of every header, one button away on each experiment.', href: '/setup/pinout' },
  { title: 'Lab manual', meta: 'PDF', text: "The department's full manual, to print or read offline.", href: '/ENCS5101-Manual.pdf', ext: true },
]
const footer = {
  code: 'ENCS5101',
  name: 'Microprocessor and Embedded Systems Laboratory',
  repo: 'ECE-Birzeit/encs5101',
  columns: [
    { title: 'Course', links: [
      { text: 'Experiments', href: '/experiments/' },
      { text: 'Setup guide', href: '/setup/' },
      { text: 'Board pinout', href: '/setup/pinout' },
    ] },
    { title: 'Downloads', links: [
      { text: 'Lab manual (PDF)', href: '/ENCS5101-Manual.pdf', ext: true },
      { text: 'Keil MDK', href: 'https://www.keil.arm.com/mdk-community/', ext: true },
      { text: 'Arduino IDE', href: 'https://www.arduino.cc/en/software', ext: true },
    ] },
    { title: 'Project', links: [
      { text: 'All ECE labs', href: 'https://birzeit.me/', ext: true },
      { text: 'Source on GitHub', href: 'https://github.com/ECE-Birzeit/encs5101', ext: true },
      { text: 'Report a problem', href: 'https://github.com/ECE-Birzeit/encs5101/issues', ext: true },
    ] },
  ],
}

export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'home-hero-actions-after': () => h(ContinueReading, { lab: 'encs5101', mode: 'card' }),
      'home-features-after': () => h(HomeSections, { items: sections }),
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
        h(SiteFooter, footer),
      ],
    })
  },
  enhanceApp({ app }) {
    app.component('ExperimentIndex', ExperimentIndex)
    app.component('Screenshot', Screenshot)
  },
} satisfies Theme
