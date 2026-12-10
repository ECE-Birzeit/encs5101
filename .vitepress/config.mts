import { defineConfig } from 'vitepress'
import { withPwa } from '@vite-pwa/vitepress'
import { linkPreviews } from './og.mts'
import { experimentEdges, sidebar } from './lab.mts'
import { fileURLToPath } from 'node:url'

const srcDir = fileURLToPath(new URL('..', import.meta.url))

// Per-experiment link previews, drawn at build time (see og.mts)
const og = linkPreviews({ code: 'ENCS5101', name: 'Microprocessor and Embedded Systems Laboratory', host: 'encs5101.birzeit.me', accent: '#3cc5cb', platform: 'Cortex-M4 · Arduino Mega · Raspberry Pi' })

// BASE_PATH is set by the GitHub Pages workflow ("/repo-name/" or "/" with a custom domain).
const base = process.env.BASE_PATH || '/'

export default withPwa(defineConfig({
  base,
  lang: 'en-US',
  title: 'ENCS5101 Microprocessor and Embedded Systems Lab',
  description:
    'Step-by-step guides for the ENCS5101 Microprocessor and Embedded Systems Laboratory at Birzeit University.',
  srcExclude: ['README.md'],
  cleanUrls: true,

  vite: {
    resolve: {
      alias: [
        // "On this page" with foldable sections (theme/components/CollapsibleOutline.vue)
        {
          find: /^.*\/VPDocAsideOutline\.vue$/,
          replacement: fileURLToPath(new URL('./theme/components/CollapsibleOutline.vue', import.meta.url)),
        },
      ],
    },
  },
  lastUpdated: true,

  // LaTeX math in any page: $inline$ and $$display$$ blocks, rendered to SVG at build time
  // by MathJax (markdown-it-mathjax3), so pages need no script or font to show it.
  markdown: { math: true },

  head: [
    // .ico first for browsers and tools without SVG favicon support; the SVG wins where it is supported.
    ['link', { rel: 'icon', href: `${base}favicon.ico`, sizes: 'any' }],
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}favicon.svg` }],
    ['link', { rel: 'apple-touch-icon', href: `${base}apple-touch-icon.png` }],
    ['meta', { name: 'theme-color', content: '#00878f' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'ECE Labs · Birzeit University' }],
    ...og.head,
    ['script', { async: '', src: 'https://www.googletagmanager.com/gtag/js?id=G-K834Q72PP9' }],
    [
      'script',
      {},
      `window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'G-K834Q72PP9');`,
    ],
  ],

  sitemap: { hostname: 'https://encs5101.birzeit.me/' },

  buildEnd: og.buildEnd,

  // No Previous page on the first experiment, no Next page on the last (see lab.mts)
  transformPageData: experimentEdges(srcDir),

  // Link previews: per-page title, the page's (or site's) description, and canonical URL.
  transformHead({ pageData, siteData }) {
    const page = pageData.frontmatter.layout === 'home' ? '' : pageData.title
    const path = pageData.relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
    return [
      ...og.transformHead({ pageData } as any),
      ['meta', { property: 'og:title', content: page ? `${page} · ENCS5101` : 'ENCS5101 Microprocessor and Embedded Systems Laboratory' }],
      ['meta', { property: 'og:description', content: pageData.frontmatter.description || pageData.description || siteData.description }],
      ['meta', { property: 'og:url', content: `https://encs5101.birzeit.me/${path}` }],
    ]
  },

  themeConfig: {
    logo: '/favicon.svg',
    siteTitle: 'ENCS5101-BZU',

    nav: [
      { text: 'Home', link: '/' },
      { text: 'Experiments', link: '/experiments/', activeMatch: '/experiments/' },
      { text: 'Pinout', link: '/setup/pinout', activeMatch: '/setup/pinout' },
      { text: 'All labs', link: 'https://birzeit.me/' },
    ],

    // Built from the pages (see lab.mts): adding an experiment or a setup page is the only step
    sidebar: sidebar(srcDir, {
      downloads: [
            { text: 'Keil MDK', link: 'https://www.keil.arm.com/mdk-community/' },
            { text: 'Arduino IDE', link: 'https://www.arduino.cc/en/software' },
            { text: 'Raspberry Pi Imager', link: 'https://www.raspberrypi.com/software/' },
            // `base` by hand: a sidebar item with target '_blank' counts as external,
            // so VitePress does not prefix it for us.
            { text: 'Full Lab Manual (PDF)', link: `${base}ENCS5101-Manual.pdf`, target: '_blank' },
      ],
      docs: [
            { text: 'Cortex-M4 Generic User Guide', link: 'https://developer.arm.com/documentation/dui0553/latest/' },
            { text: 'armasm User Guide (directives)', link: 'https://developer.arm.com/documentation/dui0473/latest/' },
            { text: 'Arduino Mega 2560 Docs', link: 'https://docs.arduino.cc/hardware/mega-2560/' },
            { text: 'Arduino Mega Full Pinout (PDF)', link: 'https://docs.arduino.cc/resources/pinouts/A000067-full-pinout.pdf' },
            { text: 'Arduino Language Reference', link: 'https://docs.arduino.cc/language-reference/' },
            { text: 'gpiozero Documentation', link: 'https://gpiozero.readthedocs.io/' },
            { text: 'Raspberry Pi GPIO Pinout', link: 'https://pinout.xyz/' },
            { text: 'ATmega2560 Datasheet', link: 'https://ww1.microchip.com/downloads/en/devicedoc/atmel-2549-8-bit-avr-microcontroller-atmega640-1280-1281-2560-2561_datasheet.pdf' },
      ],
    }),

    outline: { level: [2, 3] },

    search: { provider: 'local' },

    editLink: {
      pattern: 'https://github.com/ECE-Birzeit/encs5101/edit/main/:path',
      text: 'Edit this page on GitHub',
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/ECE-Birzeit/encs5101' },
    ],

    // The footer is theme/components/SiteFooter.vue (home page only)
  },

  // Installable, offline-capable app. Icons are rendered from favicon.svg (the sidebar logo).
  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'ENCS5101 Microprocessor and Embedded Systems Laboratory',
      short_name: 'ENCS5101',
      description:
        'Step-by-step guides for the ENCS5101 Microprocessor and Embedded Systems Laboratory at Birzeit University.',
      theme_color: '#00878f',
      background_color: '#ffffff',
      display: 'standalone',
      scope: base,
      start_url: base,
      icons: [
        { src: `${base}icons/pwa-192x192.png`, sizes: '192x192', type: 'image/png' },
        { src: `${base}icons/pwa-512x512.png`, sizes: '512x512', type: 'image/png' },
        { src: `${base}icons/maskable-512x512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        { src: `${base}favicon.svg`, sizes: 'any', type: 'image/svg+xml' },
      ],
    },
    workbox: {
      // The manual PDF is left out: it is too large to precache, and the guides do not need it offline.
      globPatterns: ['**/*.{css,js,html,svg,png,jpg,jpeg,webp,ico,txt,woff2}'],
      // Link-preview images are for chat apps and search engines, not for reading offline
      globIgnores: ['og/**'],
      maximumFileSizeToCacheInBytes: 5000000,
      // Links shared from Instagram, WhatsApp, QR tools etc. carry their own query strings;
      // the site uses none, so look every page up in the cache without them. Otherwise an
      // offline visit to "/?igsh=..." misses the cache and lands on the 404 page.
      ignoreURLParametersMatching: [/.*/],
    },
    experimental: {
      includeAllowlist: true,
    },
  },
}))
