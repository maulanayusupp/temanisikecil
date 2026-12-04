# CLAUDE.md

## Project Overview

**Temanisikecil** — Marketing landing page for educational worksheets and coding courses for children (ages 2-5+). Built as a static site with no backend; all product purchases redirect to [lynk.id/temanisikecil](https://lynk.id/temanisikecil).

Live site: https://temanisikecil.com

## Tech Stack

- **Framework**: Nuxt 3.13 (Vue 3, Composition API)
- **Styling**: Tailwind CSS 3.4 (utility-first). A few shared component classes live in `assets/css/main.css` (`btn-primary`, `btn-ink`, `btn-outline`, `btn-white`, `snap-row`, `section-title`) plus brand colours in `tailwind.config.js` (`cream`, `ink`, `body`, `brand`, `decor`, `star`)
- **Font**: Poppins (400/500/600/700) for text, Baloo 2 (700/800) for headings (`font-display`), via Google Fonts
- **UI Libraries**: HeadlessUI (mobile menu dialog), HeroIcons (icons)
- **Carousel**: nuxt-swiper (hero banner slider)
- **Analytics**: nuxt-gtag (Google Analytics G-X2G682LK7K)
- **SEO**: @nuxtjs/sitemap
- **Package Manager**: npm (package-lock.json present, bun.lockb also exists)

## Commands

```bash
npm run dev        # Start dev server
npm run build      # Build for production
npm run generate   # Generate static site
npm run preview    # Preview production build
```

## Project Structure

```
pages/index.vue                   # Single landing page, composed of components/home/*
components/home/HeroBlock.vue     # Hero (#home) with mascot
components/home/AgePicker.vue     # #pilih age chips + ProductCard per age (also #products anchor)
components/home/ProductCard.vue   # Product card (cover, price placeholder, skills, buy link)
components/home/SamplePages.vue   # #contoh sample worksheet pages (inline SVG)
components/home/HowItWorks.vue    # #cara 3 steps (also #features anchor)
components/home/BundleCard.vue    # Bundle offer
components/home/Gallery.vue       # #gallery photos
components/home/Testimonials.vue  # #testimonials
components/home/Faq.vue           # #faq accordion
components/home/StickyBuyBar.vue  # Mobile-only bottom buy bar (rendered in the layout)
components/brand/Mascot.vue       # Animated crayon mascot (inline SVG)
components/brand/WorksheetCover.vue # Product cover art, variants a–e
utils/catalog.js                  # Age groups, products, lynk.id links
plugins/reveal.ts                 # v-reveal scroll-reveal directive (respects reduced motion)
layouts/custom.vue                # Layout: NavHeader + page + TheFooter + StickyBuyBar
error.vue                         # Friendly 404 with mascot
```

Old product PNGs in `public/assets/images/products/` are kept as fallback (`fallback` field in catalog). `components/ProductList.vue` is the old product grid and is no longer used.

## Key Patterns

- **Single-page design**: hash anchors #home, #pilih, #contoh, #cara, #testimonials, #faq. Legacy anchors #products, #features, #gallery still exist because the JSON-LD in nuxt.config.ts points to them.
- **Mobile first**: designed at 390px, then `sm:`/`lg:` scale up (2-col hero, product grid on desktop). Touch targets >= 44px.
- **Animations**: CSS + Vue `<Transition>` only; everything disabled under `prefers-reduced-motion`.
- **Data is hardcoded**: products in `utils/catalog.js`, testimonials/FAQ inline in their components. Prices: `price` in catalog is null (line hidden) until a price source exists; lynk.id blocks server-side fetches (Cloudflare 403). Visible text never says "Lynk": buy buttons say "Beli di sini".
- **Redirect middleware**: `server/middleware/redirect.ts` forces https + www on the live site, but skips localhost/127.0.0.1 so `npm run dev` works locally.

## Layout

The app uses a single layout (`custom`) set in `app.vue`. Layout includes `NavHeader` + `<slot>` + `TheFooter`. There is no default layout — `app.vue` hardcodes `name="custom"`.

## External Links

- Products link to: `https://lynk.id/temanisikecil`
- Social: Instagram (in footer)
