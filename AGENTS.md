# AGENTS.md

This file is the single source of truth for structure, design and code rules in this repo. Every agent (and human) working here follows it. `CLAUDE.md` only points here.

## 1. Project overview

**Temanisikecil** has two parts in one Nuxt app:

1. **The landing page** (`/`, plus the legal pages): a marketing site for printable educational worksheets, PDF worksheets for children aged 2–5 and "unplugged" coding worksheets for age 5+. Its job is to sell. Keep it focused on that.
2. **The practice feature** ("Latihan soal", `/practice`, `/practice/[paper]`, `/compliance`): free OSN PAUD / TK A / TK B practice questions answered in the browser, one question per screen, ported from the owner's older app *Kancil Pintar*. It lives on **its own pages with its own layout** (no buy buttons). The landing only links to it (one header link, one mobile-menu card, one footer link).

- Live site: https://www.temanisikecil.com (non-www and http redirect to it)
- There is **no checkout** in this repo. Every purchase happens on the external store at `https://lynk.id/temanisikecil`. Each product links to its own checkout URL there.
- The live site has **no accounts and no database yet**. The question bank is JSON in `content/`, read on the server through a repository (section 3a). A separate **backend API (NestJS) is being built in `apps/api`** (section 12); it is not connected to the site yet.
- Audience: Indonesian parents, mostly on phones, so the site is **mobile first**.
- Landing copy is Indonesian only. The practice feature is bilingual (Indonesian default, English), see section 5b. Code comments in English or Indonesian are both fine. This file is in English.

## 2. Tech stack and commands

| What | Choice |
| --- | --- |
| Framework | Nuxt 4 (Vue 3.5, `<script setup>` Composition API), `app/` srcDir. Nuxt 3 reached end of life on 31 July 2026 |
| Language | TypeScript for new code (`lang="ts"`); older landing files are still `.js`/plain `<script setup>` and are converted when touched |
| Styling | Tailwind CSS 3 + a few shared component classes in `app/assets/css/main.css` |
| Fonts | Baloo 2 (700/800, headings) and Poppins (400–700, text), loaded from Google Fonts in `nuxt.config.ts` |
| UI helpers | `@heroicons/vue` (outline icons). `@headlessui/vue` is installed but the menu is custom now |
| Data contract | `zod` schemas in `shared/schemas` (server and scripts only, never in the browser bundle) |
| Practice i18n | Own tiny `useI18n()` composable (`app/composables/useI18n.ts`), messages in `i18n/locales/{id,en}.json`. Not `@nuxtjs/i18n`: it added ~30 KB gzip to the landing's entry bundle |
| Analytics | `nuxt-gtag` (`G-X2G682LK7K`) |
| SEO | `@nuxtjs/sitemap`, meta and JSON-LD in `nuxt.config.ts`, `usePageSeo()` on practice pages |
| Question pipeline | `scripts/soal/*` (poppler `pdftohtml`/`pdftoppm`, LibreOffice, `sharp`). Only needed on the machine that has the source papers |
| Package manager | **npm** (`package-lock.json`). `bun.lockb` is legacy, do not update it |

```bash
npm install            # install dependencies
npm run dev            # dev server on http://localhost:3000
npm run build          # production build (must pass before every commit)
npm run preview        # preview the production build
npm run typecheck      # vue-tsc over app, server and shared
npm run check          # i18n parity + practice state machine + question bank schema (run before every commit)
npm run i18n:check     # ID/EN key + placeholder parity
npm run practice:check # drives usePractice(): retry, reveal, resume, replay-wrong, scoring
npm run content:check  # every JSON in content/generated against the Zod schemas

npm run soal:manual    # rebuild only hand-written papers from content/manual/ (fast, no source files needed)
npm run soal:scan <dir>  # index the OSN source papers on disk -> content/osn/sources.json
npm run soal:import    # rebuild content/generated + public/soal from the sources (slow, needs poppler + LibreOffice)
npm run soal:check     # audit + verify keys + verify pictures + verify completeness (needs the sources)
npm run soal:recover   # recover missed keys from the .docx (-- --write)
npm run soal:review    # review sheets (-- --unreached)
npm run soal:proof <paper-id>  # visual proof sheet for one paper
```

Pass script flags after `--` (`npm run soal:import -- --only <id>`). How to add questions: `docs/MENAMBAH-SOAL.md` (Indonesian).

Backend API (`apps/api`, its own `package.json`, run the commands inside that folder; details in `apps/api/README.md`):

```bash
docker compose up -d   # (repo root) Postgres 16 + Redis 7 for local work
npm run dev            # API on http://localhost:3001/api
npm run dev:worker     # queue worker (scan pipeline)
npm run build          # compile to dist/ (copies SQL migrations)
npm run typecheck
npm test               # unit + e2e (needs Postgres db tsk_test + Redis)
npm run db:generate -- --name <change>   # SQL migration from src/db/schema
npm run db:migrate     # apply migrations
```

Do not add or upgrade packages unless the task needs it, and say so in the commit message when you do.

## 3. Directory structure

```
nuxt.config.ts                  Head (title, meta, OG/Twitter, icons, fonts, JSON-LD), modules, gtag, sitemap
                                (incl. every practice paper URL, read from content/generated/catalog.json),
                                nitro.serverAssets (content/ bundled for the server)
tailwind.config.js              Brand colors, fonts, radius, keyframes/animations (content: ./app/**)

app/                            Everything the browser runs (Nuxt 4 srcDir)
  app.vue                       <NuxtLayout><NuxtPage/></NuxtLayout>
  error.vue                     Friendly 404/error page with the mascot
  assets/css/main.css           Tailwind layers, base styles, shared component classes, reveal + animation CSS
  layouts/
    default.vue                 Landing + legal pages: SiteNavHeader + page + SiteFooter + HomeStickyBuyBar
    practice.vue                Practice pages (definePageMeta({ layout: 'practice' })): skip link, SiteAppHeader,
                                page, SiteAppFooter. Sets <html lang> to the chosen language. No buy buttons
  pages/
    index.vue                   The landing page: composes components/home/* in order
    kebijakan-privasi.vue       Privacy policy (GA, cookies, checkout, practice data on the device)
    syarat-ketentuan.vue        Terms (digital PDF, no refund, copyright, free practice feature)
    practice/index.vue          Practice catalogue: hero with counts, level doors, filters (in the URL), device
                                history + "Hapus catatan" (with confirm), paper grid, how-it-works
    practice/[paper].vue        One paper: PracticeStage + leave guard dialog + OSN source note
    compliance.vue              Where the questions come from, non-affiliation, data, accessibility (bilingual)
  components/
    brand/Mascot.vue            Crayon mascot. Props: size, color, still, mood (idle|thinking|cheer|oops), label
    brand/*                     TapMascot, WorksheetCover, InstagramIcon (landing art)
    home/*                      Landing sections (HeroBlock, AgePicker, ProductCard, SamplePages, HowItWorks,
                                BundleCard, Gallery, Testimonials, Faq, StickyBuyBar)
    game/StarGame.vue           "Tangkap Bintang" mini game (lazy-loaded, section 5a)
    legal/Page.vue              <LegalPage> shell for the legal pages
    site/NavHeader.vue          Landing header (scroll-spy, mobile menu). Has the "Latihan soal" link/card
    site/Footer.vue             Landing footer. Has the "Latihan Soal" link
    site/AppHeader.vue          Practice header: logo, "Latihan soal", "Worksheet" (/#pilih), language switcher
    site/AppFooter.vue          Practice footer: non-affiliation note, practice/compliance/legal links
    site/LanguageSwitcher.vue   ID | EN toggle (aria-pressed), stores the choice in the tsk_locale cookie
    ui/ConfirmDialog.vue        Native <dialog> confirm (safe choice is the primary button)
    practice/*                  Stage (composition root), QuestionCard, OptionButton, ProgressRail, ResultPanel,
                                ResumePrompt, PaperCard, PaperFilters, LevelDoors
    ProductList.vue             Legacy product grid, unused. Do not build on it
  composables/
    useI18n.ts                  t(key, params), tm(key), locale, setLocale (practice pages only)
    usePracticeApi.ts           useCatalog(), usePaper(id): the ONLY way pages read practice content (/api/papers)
    usePractice.ts              Reactive session over the engine (phases answering|retry|revealed|finished)
    useProgress.ts              Device history (sessions, best score, summary, clear)
    useLeaveGuard.ts            Ask before leaving a part-answered paper (router + beforeunload)
    usePracticeSfx.ts           Right/wrong tones (Web Audio, no files), mute stored on the device
    usePaperLabels.ts           Level/subject/round labels + SUBJECT_STYLE / LEVEL_STYLE colours and icons
    usePageSeo.ts               Title/description/OG/canonical for practice pages
    useFormat.ts                Locale-aware numbers, percent, dates, daysAgo
    useGameSfx.js               Star game sounds (imported explicitly by StarGame)
  features/practice/            Framework-free practice logic (explicit imports, not auto-imported)
    engine.ts                   isCorrect, scoreOf, bandOf, summarise, seeded shuffle
    catalog.ts                  PaperFilter, filterPapers, seasonsIn, bankTotals, countBy
    stores/progress.ts          Finished sessions in localStorage (ProgressStore, local implementation)
    stores/resume.ts            Unfinished papers in localStorage + resumeFor() validity rules
  utils/catalog.js              Landing data: LYNK_STORE, INSTAGRAM, SITE_URL, AGE_GROUPS, PRODUCTS, FAQS,
                                LEGAL_UPDATED, formatRupiah, ageById (also imported by nuxt.config.ts)
  utils/scroll.ts               scrollToElement() clear of the sticky header (--header-height)
  plugins/reveal.ts             v-reveal directive
  lib/star-game.js              WebGL renderer for the game. Not auto-imported

shared/                         Used by app/, server/ and scripts (alias #shared)
  schemas/question.ts           Zod: Subject, Level, Round, OptionKey, QuestionStatus, QuestionType, Option, Question
  schemas/paper.ts              Zod: PaperOrigin (osn|manual|user|scan), Paper, CatalogEntry, Catalog, lifecycle fields
  schemas/progress.ts           Zod: Attempt, ResumeState, SessionResult
  constants/practice.ts         LEVELS, SUBJECTS, ROUNDS, SCORE_BANDS, storage keys + limits
  constants/site.ts             LOCALE_COOKIE
  utils/question.ts             isPlayable() (no zod import, safe for the browser)

server/
  api/papers/index.get.ts       GET /api/papers: catalogue (papers with nothing playable left out)
  api/papers/[id].get.ts        GET /api/papers/:id: one paper with ONLY playable questions, 404 otherwise
  repositories/types.ts         PaperRepository interface (catalog, get; later create/update/remove)
  repositories/json/            JSON implementation over Nitro server assets (validated with Zod, cached)
  repositories/index.ts         Picks the implementation. Switching to a DB = add repositories/db/ + change one line
  middleware/redirect.ts        301 to https://www.temanisikecil.com (skipped for localhost)

content/                        Question bank (data, not code). Never under public/
  generated/catalog.json        Index of every paper (written by soal:import / soal:manual, never edit by hand)
  generated/papers/<id>.json    One paper each (never edit by hand)
  osn/sources.json              Inventory of the OSN source papers on the owner's disk (soal:scan)
  osn/overrides/<id>.json       Hand corrections applied on import (always win over the extractor)
  manual/<id>.json              Hand-written papers (docs/MENAMBAH-SOAL.md, Jalur B)
i18n/locales/{id,en}.json       Practice UI text (same keys and {placeholders} in both)
public/soal/<paper-id>/*.webp   Question pictures (~17 MB, generated; manual papers use their own folder)
scripts/
  check-i18n.mjs, check-practice.mjs, check-content.mjs
  soal/                         OSN import + verification pipeline from Kancil Pintar (2-space indent, as ported)
docs/MENAMBAH-SOAL.md           How to add/correct questions (OSN paper, own paper, override)
docs/backend-plan.md            Backend decisions + the backend TODO list (done / not done), see section 12
docs/backend/                   Backend design per topic (stack & hosting, architecture, data, auth edge cases, scan, API, ...)

apps/api/                       Backend API (NestJS 12 + Drizzle + Better Auth + BullMQ), see section 12 and apps/api/README.md
docker-compose.yml              Local Postgres + Redis for apps/api

public/                         Brand files, icons, og-image, robots.txt, site.webmanifest, legacy images (keep them)
```

Section anchors used by the landing header and JSON-LD: `#home`, `#pilih`, `#products`, `#contoh`, `#cara`, `#features`, `#gallery`, `#testimonials`, `#faq`. Do not remove an anchor that `nuxt.config.ts` references.

### 3a. Data flow (keep this shape)

```
content/*.json --(server assets)--> server/repositories/json --> server/api/papers --> useCatalog()/usePaper() --> pages --> components
localStorage <---------------- features/practice/stores <---- composables (useProgress, usePractice) <-------- components
```

- Components never read `content/`, `public/soal` paths they invent, or `localStorage` directly. Pages call composables; composables call the API or the stores.
- Every shape crossing a boundary comes from `shared/schemas` (`z.infer`). Add a field there first, as optional if old data lacks it.
- The API never sends a question that is not playable (`status !== 'ok'` or no answer). Drafts and `needs-review` stay on the server.
- Do not import `zod` or anything from `shared/schemas` as a value in `app/` (type imports are fine). It would put zod in the browser bundle. Put browser-safe helpers in `shared/utils`.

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

## 5b. Practice feature ("Latihan soal")

Ported from Kancil Pintar with its rules intact. These rules exist for a five-year-old with a parent beside them; do not "simplify" them away.

- **Never serve a half-read question.** A question whose key or options could not be resolved is `needs-review` and never leaves the server. A hand-written file with a mistake is refused whole by `soal:manual`.
- **Never leak the answer key into an image.** The import pipeline erases the highlight before cutting pictures.
- **A wrong answer gets a second go.** The pick is marked wrong, the right one stays hidden, "Coba lagi" / "Lihat jawaban" are offered. The question settles when right, when the answer is revealed, or when only one option is left. Getting it on the second go counts as correct and earns warmer praise.
- **Replay wrong** after a paper redoes only the missed questions, in the order seen. A focused run is **never** saved to history or resume, and the result says it was a redo.
- **Resume**: settled answers are saved to localStorage as each one lands (not on `beforeunload`). Reopening offers "Lanjutkan dari soal N" or "Mulai dari awal" with when it was last worked on. `resumeFor()` drops an entry that no longer fits the paper (different count, unknown question id).
- **Leave guard**: leaving a part-answered paper asks first (`UiConfirmDialog` for in-app navigation, the browser's own prompt on tab close). The wording says finished answers are kept.
- **Scores are encouragement, not grades.** `SCORE_BANDS` only picks the mascot mood and the closing message. No ranking, no comparison, no claim that practising improves competition results.
- **Counts are computed from the data** (`bankTotals`, `countBy`), never typed into copy.
- **Phone layout**: picture-only options are a 2-up grid; after an answer the feedback + "Soal berikutnya" bar pins to the bottom on phones (one row, mascot 44px); the retry bar may wrap to two rows; "next" scrolls back to the question; the question-number pill stays visible on phones.
- **Mascot moods** are derived from the session phase in `PracticeStage`, never set by hand: `thinking` while answering, `oops` on a wrong pick, `cheer` when right, result depends on the band.
- **Sound**: two soft synthesized tones (Web Audio, no files), created on the first tap, mute toggle with `aria-pressed`, stored in `tsk-practice-sound-v1`.
- **Device storage keys**: `tsk-practice-progress-v1` (finished sessions, max 60), `tsk-practice-resume-v1` (unfinished papers, max 6), `tsk-practice-sound-v1`, cookie `tsk_locale`. "Hapus catatan" clears progress and resume. Any new stored item goes on the privacy page and `/compliance` in the same commit.
- **Language**: one English URL per page (`/practice`, `/practice/[paper]`, `/compliance`), no `/en/` prefix. The ID/EN switch only changes the text and is kept in the `tsk_locale` cookie, so SSR renders the chosen language. No browser-language detection (many Indonesian parents use English phones). Default Indonesian. Question content is never translated, only the interface.
- **i18n rules**: all practice UI text lives in `i18n/locales/{id,en}.json`, same keys and placeholders, checked by `npm run i18n:check`. Use `const { t } = useI18n()` and `t('key', { n })` in templates (there is no global `$t`). Long prose is an array of `{ heading, body[], list[] }` sections read with `tm()`. Landing components do not use `useI18n` (keeps it out of the landing bundle).
- **Never show the word "OSN" (or "Olimpiade Siswa Nasional") in visible text** of the practice feature, in either language: headings, copy, SEO title/description, OG text, legal pages, compliance. Use neutral wording ("latihan soal", "paket latihan", "soal latihan PAUD dan TK"). The owner asked for this on 4 Dec 2026. Internal names stay as they are (`origin: 'osn'`, `content/osn/`, `scripts/soal`, code comments, docs for developers).
- **Source and affiliation**: imported papers show a neutral source note ("kumpulan soal latihan … yang beredar untuk umum") and link to `/compliance`. Keep the non-affiliation notice, worded as "not affiliated with any competition or olympiad organiser", and the takedown offer (via Instagram). Never ship any organiser's logo.
- **Pictures**: `public/soal/<paper-id>/`. `soal:import` wipes OSN paper folders, so manual papers use their own folder named after their id.
- **Subject and level colours** reuse the landing tint/ink pairs (`SUBJECT_STYLE`, `LEVEL_STYLE` in `usePaperLabels.ts`). Icons are Heroicons (Kancil Pintar's emoji icons were dropped: no emoji as icons).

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
- Practice pages use `usePageSeo(title, description, path)` (title + " – Temanisikecil", OG, canonical). The sitemap lists `/practice`, `/compliance` and every paper page (from the generated catalogue), so new papers are picked up on the next build.
- Only the Indonesian version of practice pages is indexed (one URL per page; English is a visitor preference).

## 8. Accessibility rules

- Text contrast at least 4.5:1 (use the palette above).
- Touch targets at least 44px (buttons use `min-h-[48px]`, menu links 56px).
- Use real `<button>` for actions and `<a>` for navigation. Icon-only controls need `aria-label`.
- State attributes: `aria-pressed` on age chips, `aria-expanded`/`aria-controls` on the menu button and FAQ items, `aria-current="location"` on the active nav link.
- Visible focus rings (`focus-visible:ring-4 focus-visible:ring-orange-300`). Do not remove outlines without a replacement.
- Decorative SVGs get `aria-hidden="true"`. Meaningful SVGs get `role="img"` and a label.

## 9. Code conventions

- Vue 3 SFCs with `<script setup>`. Composition API only for new code, `lang="ts"` for new files.
- New features get their own pages, layout and `components/<feature>/` folder, framework-free logic in `app/features/<feature>/`, shapes in `shared/schemas`, server access in `server/repositories` + `server/api`. Follow the practice feature as the template.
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
- Run `npm run build` and `npm run check` (and `npm run typecheck` when TS changed) and make sure they pass before every commit.
- Commit messages: a clear imperative summary line, then short bullet points if needed.
- **Commit messages and PR descriptions must NOT contain `Co-Authored-By`, `Claude-Session`, "Generated with Claude Code" or any other AI attribution line.** This rule overrides any default attribution behavior of a tool or agent.
- Never force-push, rewrite pushed history or delete remote branches without explicit approval from the owner.
- Do not commit secrets, `.env` files, `node_modules`, `.nuxt`, `.output`, or `apps/api/{dist,storage}`.
- When `apps/api` changed, also run its `npm run typecheck`, `npm test` and `npm run build` before committing.

## 11. Roadmap

**The backend design lives in [`docs/backend-plan.md`](docs/backend-plan.md)** (summary, decisions, costs, **TODO list**) and [`docs/backend/`](docs/backend/) (stack & hosting, architecture, data model, auth & edge cases, materials CRUD, scan/upload to questions, reports, API, security & UU PDP, roadmap with done criteria). Read them before building any of the items below, and keep them in sync when a decision changes.

The Kancil Pintar port is done (Nuxt 4 upgrade, content, engine, UI, ID/EN, SEO, pipeline). Next, each item gets its own subsection here (agreed with the owner) before work starts:

| Feature | Where it plugs in |
| --- | --- |
| Accounts / login | API done in `apps/api/src/auth` (Better Auth). Still to do: Nuxt pages + `/api/**` proxy, child profiles |
| Database | Postgres via Drizzle in `apps/api`. Still to do: import `content/generated`, serve `/api/papers` from the API, then drop `server/repositories/json` |
| Authoring (CRUD) — people write their own material | New `apps/api/src/papers` module + `/studio` pages (own layout), `components/studio/`, `origin: 'user'`, `publishStatus: draft → published` |
| Scan / upload (photo, scan or PDF) to questions | API done in `apps/api/src/scans` (+ `ocr/`): upload → queue → worker → **draft** paper. Still to do: review screen at `/studio/scans/[id]`, real-key accuracy test |
| Reports | `apps/api/src/reports` + `/laporan` pages, reading practice sessions/attempts. Keep question ids stable (`legacy_id` = `<paper-id>-qNN`) |
| Material management | List/filter endpoints in the papers module, reuse `PaperCard`/`PaperFilters` |

Known gaps carried over from Kancil Pintar: 58 held-back (`needs-review`) questions still need a person or a pipeline fix (see Kancil Pintar's TODO.md); Kancil Pintar's `check-browser.mjs`, favicon and OG scripts were not ported (this site has its own icons).

## 12. Backend (`apps/api`)

The backend is a separate **NestJS 12** app in `apps/api` (owner's decision, December 2026). Decisions, costs and hosting: `docs/backend-plan.md`; per-topic design: `docs/backend/`.

**The TODO rule.** `docs/backend-plan.md` has a **TODO** list (`[x]` done, `[ ]` not done). Every backend feature, fix or decision must:
1. read the TODO list before starting (is it already planned or done? does it depend on something unchecked?),
2. update it in the **same commit**: tick what is now done, add new items you discovered (gaps, follow-ups, known risks), and keep the numbers in it true (e.g. test count),
3. update the matching `docs/backend/*` page when behaviour changed (endpoints, tables, edge cases, costs).
A backend change without a TODO update is not finished. This also applies to web work that is part of a backend feature (login pages, review screen, proxy).

Stack (keep it unless the owner decides otherwise): NestJS 12 (ESM) · Drizzle ORM + Postgres 16 (SQL migrations in git) · Zod 4 for every input (`ZodPipe`, env, OCR output) · Better Auth via `@thallesp/nestjs-better-auth` (email+password with required verification, Google, admin plugin roles `member|author|admin`) · BullMQ + Redis for background jobs · S3-compatible storage (local driver in dev/test) · sharp + poppler for images/PDF · Claude (`@anthropic-ai/sdk`, structured output) for scan extraction · Vitest + supertest against real Postgres/Redis.

Rules:
- **One module per feature** (`src/<feature>/`): controller (thin), service (rules, ownership, quotas, audit), `*.dto.ts` (Zod), tests. Drizzle is used directly in services; move reused/complex queries to `<feature>.queries.ts`. No generic repository layer.
- **Every route needs a session by default** (global Better Auth guard). Public routes say so with `@AllowAnonymous()`. System roles with `@Roles([...])` / `@UserHasPermission(...)`; ownership is checked in the service and someone else's record answers **404**, never 403.
- **Validate every input with Zod** (`new ZodPipe(Schema)` on body, params, query, headers). New env vars go in `src/config/env.ts` (validated at boot) and `.env.example`.
- **Errors** are thrown as `ApiError(status, code, message, details?)` and leave as `{ error: { code, message, details } }`. Add new codes to `src/common/errors.ts` and `docs/backend/08-api.md`.
- **Responses are explicit DTOs** (`toDto`), never raw rows. Never return password hashes, answer keys of unplayed questions, storage keys or another user's data.
- **Schema changes**: edit `src/db/schema/*.ts`, run `npm run db:generate -- --name <change>`, read the SQL, commit it. Additive first; never drop data without a backup step. Better Auth checks its tables at runtime, so keep its column names.
- **Anything slower than ~2 s runs in the worker** (BullMQ queue, job status stored in our own table, idempotent processors, retries with backoff). The API process must not import `OcrModule` or processors.
- **Uploads**: detect the type from the bytes (`helpers/file-type.ts`), enforce size/count/page limits, strip metadata, generate storage keys server-side, keep originals in the private bucket and delete them after the retention period.
- **Scan output is always a draft.** Nothing from a scan or a user is playable until a person reviews it (same spirit as `needs-review`).
- **Claude API**: model comes from `OCR_MODEL` (default `claude-opus-5-5`); keep structured output + server-side fallbacks; record tokens and cost per job; bump `PROMPT_VERSION` when the prompt changes. Changing the default model is the owner's call after an accuracy test.
- **Tests first for edge cases.** Every edge case listed in `docs/backend/04` and `06` has a test; add one when you find a new case. Tests run against real Postgres (`tsk_test`) and Redis (db 15), never mocks of the database.
- **Logs** never contain cookies, authorization headers, passwords, tokens or uploaded content.
- Do not add packages without a reason in the commit message; pin experimental ones.

