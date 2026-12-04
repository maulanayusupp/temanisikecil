import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'
import { FAQS, PRODUCTS, SITE_URL, LYNK_STORE, INSTAGRAM } from './app/utils/catalog.js'

// Practice paper pages sit behind a dynamic route, so the sitemap is told about
// them. Read from the generated catalogue so the sitemap and the bank agree.
const catalogPath = fileURLToPath(new URL('./content/generated/catalog.json', import.meta.url))
const paperIds: string[] = (() => {
  try {
    const catalog = JSON.parse(readFileSync(catalogPath, 'utf8')) as { papers: { id: string; playableCount: number }[] }
    return catalog.papers.filter((paper) => paper.playableCount > 0).map((paper) => paper.id)
  } catch {
    return []
  }
})()

const TITLE = 'Temanisikecil – Worksheet Edukatif Anak 2–5 Tahun & Coding 5+'
const DESCRIPTION = 'Worksheet PDF edukatif untuk anak usia 2–5 tahun dan worksheet coding untuk usia 5+. Cetak di rumah, belajar sambil bermain: asah motorik halus, kreativitas, dan logika si kecil.'
const OG_IMAGE = `${SITE_URL}/og-image.png`
const OG_IMAGE_ALT = 'Temanisikecil – worksheet edukatif untuk anak 2–5 tahun dan coding 5+'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  app: {
    head: {
      htmlAttrs: {
        lang: 'id',
      },
      title: TITLE,
      link: [
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        { rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: "" },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&family=Poppins:wght@400;500;600;700&display=swap"
        },
        {
          rel: "canonical",
          href: "https://www.temanisikecil.com/"
        },
        // Ikon
        { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32.png' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/site.webmanifest' },
      ],
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#FFF7EA' },
        { name: 'description', content: DESCRIPTION },
        { name: 'keywords', content: 'worksheet anak, worksheet edukatif, worksheet PDF anak, lembar kerja anak, worksheet PAUD, worksheet TK, worksheet anak 2 tahun, worksheet anak 3 tahun, worksheet anak 4 tahun, worksheet motorik halus, coding anak, worksheet coding, unplugged coding anak, aktivitas anak di rumah, kurangi screen time, temanisikecil' },
        { name: 'author', content: 'Temanisikecil' },
        { name: 'robots', content: 'index, follow, max-image-preview:large' },
        // Open Graph
        { property: 'og:type', content: 'website' },
        { property: 'og:url', content: 'https://www.temanisikecil.com/' },
        { property: 'og:title', content: TITLE },
        { property: 'og:description', content: 'Worksheet PDF untuk usia 2–5 tahun dan coding untuk 5+. Cetak di rumah, belajar sambil bermain. Waktu layar jadi waktu belajar yang seru!' },
        { property: 'og:image', content: OG_IMAGE },
        { property: 'og:image:type', content: 'image/png' },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:image:alt', content: OG_IMAGE_ALT },
        { property: 'og:site_name', content: 'Temanisikecil' },
        { property: 'og:locale', content: 'id_ID' },
        // Twitter Card
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: TITLE },
        { name: 'twitter:description', content: 'Worksheet PDF untuk usia 2–5 tahun dan coding untuk 5+. Cetak di rumah, belajar sambil bermain.' },
        { name: 'twitter:image', content: OG_IMAGE },
        { name: 'twitter:image:alt', content: OG_IMAGE_ALT },
      ],
      script: [
        {
          type: 'application/ld+json',
          innerHTML: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            "name": "Temanisikecil",
            "url": SITE_URL,
            "inLanguage": "id-ID",
            "description": "Worksheet edukatif untuk anak usia 2–5 tahun dan worksheet coding untuk usia 5+."
          })
        },
        {
          type: 'application/ld+json',
          innerHTML: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            "name": "Temanisikecil",
            "url": SITE_URL,
            "logo": `${SITE_URL}/brand/logo-mark-512.png`,
            "image": `${SITE_URL}/brand/logo-horizontal.png`,
            "sameAs": [INSTAGRAM, LYNK_STORE],
            "contactPoint": {
              "@type": "ContactPoint",
              "url": INSTAGRAM,
              "contactType": "customer service",
              "availableLanguage": "id"
            }
          })
        },
        {
          type: 'application/ld+json',
          innerHTML: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            "name": "Navigasi Temanisikecil",
            "description": "Menu utama situs Temanisikecil",
            "itemListElement": [
              { "@type": "SiteNavigationElement", "position": 1, "name": "Pilih worksheet sesuai usia", "url": `${SITE_URL}/#pilih` },
              { "@type": "SiteNavigationElement", "position": 2, "name": "Contoh halaman", "url": `${SITE_URL}/#contoh` },
              { "@type": "SiteNavigationElement", "position": 3, "name": "Cara beli", "url": `${SITE_URL}/#cara` },
              { "@type": "SiteNavigationElement", "position": 4, "name": "Testimoni", "url": `${SITE_URL}/#testimonials` },
              { "@type": "SiteNavigationElement", "position": 5, "name": "Pertanyaan umum", "url": `${SITE_URL}/#faq` }
            ]
          })
        },
        {
          type: 'application/ld+json',
          innerHTML: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            "name": "Worksheet Temanisikecil",
            "itemListElement": PRODUCTS.map((p, i) => ({
              "@type": "ListItem",
              "position": i + 1,
              "item": {
                "@type": "Product",
                "name": p.name,
                "url": p.href,
                "image": `${SITE_URL}${p.fallback}`,
                "description": `Worksheet PDF digital, bisa dicetak ulang. Melatih ${p.skills.join(', ').toLowerCase()}.`,
                "brand": { "@type": "Brand", "name": "Temanisikecil" }
              }
            }))
          })
        },
        {
          type: 'application/ld+json',
          innerHTML: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": FAQS.map((f) => ({
              "@type": "Question",
              "name": f.q,
              "acceptedAnswer": { "@type": "Answer", "text": f.a }
            }))
          })
        }
      ]
    }
  },
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['~/assets/css/main.css'],
  postcss: {
    plugins: {
      tailwindcss: {},
      autoprefixer: {},
    },
  },
  modules: ['nuxt-gtag', '@nuxtjs/sitemap'],


  // The question bank is read on the server through server/repositories,
  // bundled as Nitro server assets (works the same in dev and production).
  nitro: {
    serverAssets: [{ baseName: 'content', dir: fileURLToPath(new URL('./content', import.meta.url)) }],
  },
  gtag: {
    id: 'G-X2G682LK7K',
    config: {
      page_title: 'Temanisikecil - Worksheet Edukatif untuk Anak | Aktivitas & Coding'
    },
  },
  sitemap: {
    urls: paperIds.map((id) => `/practice/${id}`),
  },
  site: {
    url: 'https://www.temanisikecil.com',
    name: 'Temanisikecil - Worksheet Edukatif untuk Anak | Aktivitas & Coding'
  },
})
