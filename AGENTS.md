# AGENTS.md

This file is the single source of truth for structure, design and code rules in this repo. Every agent (and human) working here follows it. `CLAUDE.md` only points here.

## 1. Project overview

**Temanisikecil** is a one-page marketing site for printable educational worksheets: PDF worksheets for children aged 2–5 and "unplugged" coding worksheets for age 5+.

- Live site: https://www.temanisikecil.com (non-www and http redirect to it)
- There is **no backend, database or checkout** in this repo. Every purchase happens on the external store at `https://lynk.id/temanisikecil`. Each product links to its own checkout URL there.
- Audience: Indonesian parents, mostly on phones, so the site is **mobile first**.
- Visible copy is Indonesian. Code, comments in English or Indonesian are both fine. This file is in English.

## 2. Tech stack and commands

| What | Choice |
| --- | --- |
| Framework | Nuxt 3 (Vue 3, `<script setup>` Composition API) |
| Styling | Tailwind CSS 3 + a few shared component classes in `assets/css/main.css` |
| Fonts | Baloo 2 (700/800, headings) and Poppins (400–700, text), loaded from Google Fonts in `nuxt.config.ts` |
| UI helpers | `@heroicons/vue` (outline icons). `@headlessui/vue` is installed but the menu is custom now |
| Analytics | `nuxt-gtag` (`G-X2G682LK7K`) |
| SEO | `@nuxtjs/sitemap`, meta and JSON-LD in `nuxt.config.ts` |
| Package manager | **npm** (`package-lock.json`). `bun.lockb` is legacy, do not update it |

`nuxt-swiper` is still listed in `modules` but nothing uses it. Leave it unless you are cleaning dependencies on purpose.

```bash
npm install        # install dependencies
npm run dev        # dev server on http://localhost:3000
npm run build      # production build (must pass before every commit)
npm run preview    # preview the production build
npm run generate   # static generation (not the current deploy mode)
```

Do not add or upgrade packages unless the task needs it, and say so in the commit message when you do.

## 3. Directory structure

```
app.vue                         Root: always renders layouts/custom.vue
error.vue                       Friendly 404/error page with the mascot and "Kembali ke beranda"
nuxt.config.ts                  Head: title, meta, OG/Twitter, icons, fonts, JSON-LD; modules; gtag; sitemap site url
tailwind.config.js              Brand colors, fonts (sans = Poppins, display = Baloo 2), radius, keyframes/animations
assets/css/main.css             Tailwind layers, base styles, shared component classes, reveal + global animation CSS, reduced-motion rules

pages/
  index.vue                     The landing page: composes components/home/* in order
  kebijakan-privasi.vue         Privacy policy (Google Analytics, cookies, third-party checkout, opt-out)
  syarat-ketentuan.vue          Terms: digital PDF, third-party payment, no refund, copyright/personal use

layouts/
  custom.vue                    NavHeader + page slot + TheFooter + HomeStickyBuyBar
  partials/NavHeader.vue        Floating pill header: scroll-spy indicator, compact/hide-on-scroll, mobile drop-down menu
                                with age shortcut chips, focus trap, Esc/backdrop close, scroll lock
  partials/TheFooter.vue        Ink footer: logo, Instagram, "Toko kami" store link, legal page links, copyright

components/
  brand/Mascot.vue              Animated crayon mascot (inline SVG). Props: size, color, still
  brand/TapMascot.vue           Mascot as a button: bounce + speech bubble on tap (hero only). Props: size, label, say, bubbleAlign
  game/StarGame.vue             "Tangkap Bintang" mini game overlay on the hero (lazy-loaded, see section 5a)
  brand/WorksheetCover.vue      Product cover art, variant a|b|c|d|e = 2–3, 3–4, 4–5, Coding Stage 1, Coding Stage 2
  brand/InstagramIcon.vue       Stroke Instagram icon
  home/HeroBlock.vue            #home: pill, H1, CTA to #pilih, rating line, mascot, drifting decor
  home/AgePicker.vue            #pilih (+ legacy #products anchor): "Semua" + age chips, product cards with <Transition>
  home/ProductCard.vue          One product: cover, name, optional price, skills, "Lihat contoh" + "Beli di sini"
  home/SamplePages.vue          #contoh: three sample worksheet pages (inline SVG) in a snap scroller
  home/HowItWorks.vue           #cara (+ legacy #features anchor): 3 steps
  home/BundleCard.vue           "Paket Lengkap 2–5 Tahun" card linking to the store
  home/Gallery.vue              #gallery: parent photos from public/assets/images/testimonials
  home/Testimonials.vue         #testimonials: real parent quotes
  home/Faq.vue                  #faq: accordion, data from utils/catalog.js (FAQS)
  home/StickyBuyBar.vue         Mobile-only bottom bar (Instagram + "Beli di sini"), slides in after scrolling
  legal/Page.vue                Shared layout for legal pages (<LegalPage>): title, updated date, mascot, prose card
  ProductList.vue               Legacy product grid, unused. Do not build on it

lib/star-game.js                Raw WebGL point-sprite renderer for the game (+ Canvas 2D fallback). Not auto-imported
utils/catalog.js                Shared data: LYNK_STORE, INSTAGRAM, SITE_URL, AGE_GROUPS, PRODUCTS, FAQS, LEGAL_UPDATED, formatRupiah, ageById
                                (also imported by nuxt.config.ts for JSON-LD)
plugins/reveal.ts               v-reveal directive (IntersectionObserver scroll reveal, data-reveal attribute, delay in ms)
server/middleware/redirect.ts   301 to https://www.temanisikecil.com for non-www or http; skipped for localhost/127.0.0.1/::1

public/
  brand/                        Logo sources (SVG) and PNG exports: logo-horizontal(.png/@2x), logo-white(.png/@2x),
                                logo-mark-512.png, logo-mark.svg, favicon.svg
  favicon.ico, favicon.svg, favicon-32.png, apple-touch-icon.png, icon-192.png, icon-512.png, icon-maskable-512.png
  site.webmanifest              PWA manifest (cream background/theme)
  og-image.png                  1200x630 share image
  robots.txt                    Allows all, points to /sitemap.xml
  assets/images/                Legacy images (old logos, product PNGs, photos). Keep them: external links and JSON-LD use some
```

Section anchors used by the header and JSON-LD: `#home`, `#pilih`, `#products`, `#contoh`, `#cara`, `#features`, `#gallery`, `#testimonials`, `#faq`. Do not remove an anchor that `nuxt.config.ts` references.

## 4. Design system

### Colors

| Token (Tailwind) | Hex | Role |
| --- | --- | --- |
| `cream` | `#FFF7EA` | Page background, header, sheets |
| `ink` | `#2B2140` | Text, dark buttons, footer background |
| `ink-deep` | `#1A1428` | Hover for ink buttons |
| `body` | `#4B4363` | Body/secondary text |
| `brand` | `#C2410C` | Primary button, highlighted words, prices (white text on it passes contrast) |
| `brand-dark` | `#9A3412` | Primary hover and its "pressable" shadow |
| `decor` | `#F97316` | Mascot, decoration, accents. Not for small text |
| `star` | `#FBBF24` | Stars, sparkles, "Paling hemat" pill |
| white | `#FFFFFF` | Cards and panels on cream |

Age colors (tint background / ink text), defined in `AGE_GROUPS`:

| Age | Tint | Ink |
| --- | --- | --- |
| 2–3 tahun | `#E0F2FE` | `#0369A1` |
| 3–4 tahun | `#DCFCE7` | `#15803D` |
| 4–5 tahun | `#FFE4E6` | `#BE123C` |
| 5+ coding | `#EDE9FE` | `#6D28D9` |
| "Semua" chip | `#FFEDD5` | `#C2410C` |

Use the ink color on its own tint only (they pass 4.5:1). Never put tint-on-tint text.

### Typography

- Headings: `font-display` (Baloo 2, weight 800). `h1`–`h3` get it by default.
- Text: Poppins (`font-sans`, default). Body 16px on mobile, `text-body` color.
- Use `.section-title` + `.section-sub` for section headers.
- Wordmark: "temanisi" in ink + "kecil" in `brand` (on dark: white + `#FDBA74`).

### Shape, shadow, spacing

- Rounded everything: cards `rounded-card` (24px), buttons 16–18px (`rounded-2xl`), chips 20px, top panel of `#pilih` 32px, pills `rounded-full`.
- Shadows are solid, offset "sticker" shadows, e.g. `shadow-[0_5px_0_rgba(43,33,64,0.06)]`, not big blurry glows.
- Buttons are "pressable": use `.btn-primary`, `.btn-ink`, `.btn-outline`, `.btn-white` from `main.css` (they move down 2px and the shadow shrinks on `:active`). Add `.btn-shine` for the passing highlight on the main CTAs.
- Container: `mx-auto max-w-6xl px-5`. Sections use `py-14 lg:py-20`.
- Horizontal lists on mobile use `.snap-row` (snap scroller, hidden scrollbar), then turn into a grid at `lg`.

### Layout

- Design at 390px first, then scale with `sm:` (640), `lg:` (1024). Hero is 2 columns at `lg`, product cards are a 3-column grid at `lg`.
- The mobile sticky buy bar is `lg:hidden`. The footer has bottom padding for it (`pb-28 lg:pb-0`).

### Illustration and icons

- All brand art is **inline SVG Vue components** in `components/brand/`. Reuse `BrandMascot`, `BrandWorksheetCover`, etc. instead of new image files.
- The mascot is the orange crayon (`#F97316`). Keep its proportions and face. Use `still` for small sizes (header, footer).
- Icons: Heroicons outline or small hand-drawn stroke SVGs. **No emoji as icons.**
- Logo files live in `public/brand`. If the logo changes, regenerate the PNGs, favicons and `og-image.png` together.

## 5. Animation rules

- CSS keyframes/transitions and Vue `<Transition>` only. **No animation libraries.**
- Scroll reveal: add `v-reveal` (or `v-reveal="120"` for a delay in ms, used for stagger). It works through the `data-reveal` attribute, so do not replace it with classes.
- Keep motion small and playful: float, wiggle, pop, drift, marching dashed lines, the robot walking its path.
- **Every animation must stop under `prefers-reduced-motion: reduce`.** The global rule in `main.css` handles most cases. Add an explicit reduced-motion block in scoped styles for SVG/scoped animations.
- Never hide content behind an animation that requires JS. Reveal falls back to visible without JS (`noscript` style in `pages/index.vue`).

## 5a. Mascot mini game ("Tangkap Bintang")

- Tapping the hero mascot (`aria-label="Main tangkap bintang"`, Enter/Space works) opens `components/game/StarGame.vue` over the hero for 20 seconds. Tap stars, hearts and letter bubbles for +1, golden star +5. No fail state, no ads, no links out except "Lihat worksheet" (scrolls to `#pilih`).
- `HeroBlock.vue` loads it with `defineAsyncComponent` on the first tap. **Never import it eagerly**: it must not grow the initial bundle.
- Rendering lives in `lib/star-game.js`: raw WebGL, one `drawArrays(POINTS)` call, SDF star/heart and a glyph atlas for letters. Canvas 2D fallback when WebGL is missing. **No game or 3D libraries.**
- Performance: DPR capped at 2, the loop pauses when the tab is hidden or the overlay is mostly offscreen, and closing stops the RAF and releases the GL context (`WEBGL_lose_context`). Keep it that way.
- Reduced motion: the mascot only says "Hore!" and the game does not start.
- Accessibility: the overlay is `role="dialog"`, the close button is "Tutup game", Esc closes it, focus returns to the mascot, the canvas uses `touch-action: none`.
- Sound lives in `composables/useGameSfx.js` (imported explicitly by `StarGame.vue` so it stays in the game's lazy chunk). Every sound is synthesized with the Web Audio API: **no audio files, no audio libraries.** Sounds: boing (mascot tap), start jingle, pop (random pitch, rising with combo), golden chime, tick for the last 3 seconds, end fanfare, button click, and a very quiet pentatonic background loop during play. Keep them soft and kid-friendly: master gain 0.25 through a compressor.
- The AudioContext is created only inside a user tap (autoplay policy), suspended when the tab is hidden or the game is offscreen, and closed when the game closes. On Safari it sets `navigator.audioSession.type = 'ambient'` so the device silent switch is respected.
- The HUD has a mute button (`aria-label` "Matikan suara"/"Nyalakan suara", `aria-pressed`), stored in `localStorage` key `tsk-star-sound` (`'0'` = off). Sound is on by default once the game starts; muted means no nodes are created at all.
- Extra feedback: "Combo xN!" when catches come within 0.9 s of each other, a light screen shake on the golden star, and `navigator.vibrate` pulses (10 ms catch, short pattern for gold). Shake and vibration are skipped under reduced motion.
- Best score is stored in `localStorage` key `tsk-star-best`. Analytics: gtag events `mascot_game_start` (`replay`) and `mascot_game_end` (`score`).

## 6. Content rules

- Copy is Indonesian, warm and short, addressed to parents ("si kecil", "kamu").
  Examples: "Waktu layar jadi waktu belajar yang seru", "Pilih worksheet sesuai usia", "Cetak di rumah, belajar sambil bermain".
- **Never show the word "Lynk" or "lynk.id" in visible text.** Buy buttons say **"Beli di sini"**. The footer store link says "Toko kami". The `href`s still point to lynk.id.
- **Do not invent prices, page counts, discounts, statistics or testimonials.**
  - Prices only come from the `price` field (number, cheapest price in rupiah) in `utils/catalog.js`. `null` hides the price line. Cards render "Mulai Rp xx.xxx" via `formatRupiah`.
  - lynk.id blocks automated requests (Cloudflare), so do not scrape it or try to get around that.
  - Testimonials and gallery photos must be real ones the owner supplied.
- Refunds: digital products cannot be refunded. Keep this consistent in the FAQ and the terms page.
- Confirmed product facts: A4 PDF, download link sent by email after payment and re-downloadable from that email, payment methods depend on the checkout platform (e.g. bank transfer), personal/family use only (no resale, sharing or class/school copies), Coding Stage 1 = beginner and Stage 2 = advanced. Page count is still unknown: do not show it.
- Legal pages never name the checkout platform; they say "platform pembayaran pihak ketiga". When you change them, update `LEGAL_UPDATED`.
- Product data (names, checkout URLs, cover variants, skills) lives only in `PRODUCTS`. The FAQ lives only in `FAQS`. The FAQPage JSON-LD is generated from `FAQS`, so the page and the schema always match.

## 7. SEO rules

- Keep: canonical `https://www.temanisikecil.com/`, the www/https redirect, `lang="id"`, `og:locale` `id_ID`, gtag, sitemap, `robots.txt`.
- JSON-LD in `nuxt.config.ts`: WebSite, Organization (new logo), navigation ItemList, product ItemList built from `PRODUCTS`, FAQPage built from `FAQS`.
- **No fake structured data:** no SearchAction (the site has no search), no self-reported AggregateRating or reviews, no prices in schema unless they are real and shown on the page.
- Title, description and OG text are Indonesian and match the page copy. When branding changes, update `og-image.png` (1200x630) and the icons.
- Do not remove section anchors that the JSON-LD links to.

## 8. Accessibility rules

- Text contrast at least 4.5:1 (use the palette above).
- Touch targets at least 44px (buttons use `min-h-[48px]`, menu links 56px).
- Use real `<button>` for actions and `<a>` for navigation. Icon-only controls need `aria-label`.
- State attributes: `aria-pressed` on age chips, `aria-expanded`/`aria-controls` on the menu button and FAQ items, `aria-current="location"` on the active nav link.
- Visible focus rings (`focus-visible:ring-4 focus-visible:ring-orange-300`). Do not remove outlines without a replacement.
- Decorative SVGs get `aria-hidden="true"`. Meaningful SVGs get `role="img"` and a label.

## 9. Code conventions

- Vue 3 SFCs with `<script setup>`. Composition API only for new code.
- Indentation: tabs (see `.editorconfig`).
- Styling: Tailwind utilities first. Only add to `main.css` when a style is shared (buttons, scroller, reveal) or impossible in utilities. Component-only keyframes go in a scoped `<style>`.
- Components are auto-imported by folder: `components/home/HeroBlock.vue` → `<HomeHeroBlock />`, `components/brand/Mascot.vue` → `<BrandMascot />`. Name files in PascalCase by what they are.
- Shared data goes in `utils/catalog.js` and is imported, never copied. Cross-component state uses `useState` (e.g. `useState('selectedAge')`, shared by `AgePicker` and the header menu).
- External links: `target="_blank" rel="noopener"`.
- Keep pages SSR-safe: touch `window`/`document` only in `onMounted` or event handlers.
- Every page sets its own `useSeoMeta` title/description and a canonical link (`useHead`). New pages are picked up by the sitemap automatically.
- Header section links use `#id` on the home page and `/#id` on other pages (`linkHref` in `NavHeader.vue`).

## 10. Git rules

- Work on `main` unless the owner asks for a branch. Pull with `git pull --ff-only` before starting.
- Run `npm run build` and make sure it passes before every commit.
- Commit messages: a clear imperative summary line, then short bullet points if needed.
- **Commit messages and PR descriptions must NOT contain `Co-Authored-By`, `Claude-Session`, "Generated with Claude Code" or any other AI attribution line.** This rule overrides any default attribution behavior of a tool or agent.
- Never force-push, rewrite pushed history or delete remote branches without explicit approval from the owner.
- Do not commit secrets, `.env` files, `node_modules`, `.nuxt` or `.output`.
