# PTP — Perfect Trip Planning

> **The travel super-app.** Your own local guide, everywhere.

A production-style product/investor site for PTP: plan, book and navigate a whole trip in one app, with an AI guide that knows the city like someone who lives there. No framework, no build step, no dependencies: hand-written HTML, CSS and vanilla JS. Drop it on any static host.

![PTP landing page](assets/img/og.png)

---

## What's in here

- **Custom design system** — aurora gradients, editorial serif display type, glass surfaces, film grain, light + dark themes.
- **Animated hero** — line-masked headline reveal, 3D-tilting product mockup, floating stat chips, animated starfield canvas, parallax aurora blobs, dotted flight paths.
- **Product-first narrative** — six product pillars, a "the guide" section with a live guide chat mock, and a four-screen app showcase (Plan / Book / Navigate / Pay).
- **Working live demo** — pick Kyoto, Paris or Lisbon and watch the planner "type" a prompt, think, then build a day-by-day itinerary with costs. Day tabs, replay, and a functional ask box.
- **Six-card bento feature grid** with mouse-follow spotlights and bespoke mini-UI visuals.
- **Coverage** — six hand-drawn SVG destination scenes, category filters, save-to-wishlist hearts, plus coverage stats.
- **Why now + business model** — investor framing for the market shift, revenue lines and monthly/yearly pricing toggle.
- **Get the app CTA** — App Store / Google Play "coming soon" buttons, email notify form, and an investor contact.
- **Mobile-first polish** — full-screen menu, swipeable phone row, sticky mobile CTA that hides over interactive sections, safe-area support, no horizontal overflow.
- **Accessibility & performance** — skip link, focus traps, ARIA states, keyboard-operable tabs/accordion, `prefers-reduced-motion` support, system-font fallbacks, capped canvas DPR, paused off-screen animation.
- **SEO** — canonical, Open Graph/Twitter cards with a generated 1200×630 image, JSON-LD, sitemap, robots.

## Run it locally

```bash
npm run dev
# → http://localhost:4321
```

Any static server works (`python -m http.server`, `npx serve`, …). There is no compile step.

## Deploy

Live at **https://www.perfecttripplanning.com/**.

The repo ships with a GitHub Pages workflow (`.github/workflows/deploy.yml`).

1. Push to `main`.
2. In **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**.
3. The next push deploys automatically.

The custom domain is set in **Settings → Pages → Custom domain** and mirrored by the `CNAME` file at the repo root (the workflow copies it into the published artifact).

> If you ever change the domain, update `CNAME`, `canonical`, `og:url`, `og:image`, `twitter:image`, `robots.txt` and `sitemap.xml`.

### DNS setup (GoDaddy)

| Record | Name | Value |
| --- | --- | --- |
| CNAME | `www` | `wolfnodehq-coder.github.io` |
| A | `@` | `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` |

`www` is the canonical host. With the apex A records pointing at GitHub, `perfecttripplanning.com` redirects to `https://www.perfecttripplanning.com/`. Delete any GoDaddy domain-forwarding/parking rule for the apex — it currently sends the bare domain to a parked `/lander` page.

### Cache busting

GitHub Pages serves HTML with `Cache-Control: max-age=600`, so an open tab can keep showing the previous build for up to ten minutes after a deploy. The stylesheet and script are referenced with a version query (`?v=5`). **Bump it whenever you edit `styles.css` or `app.js`** so returning visitors fetch the new files immediately:

```html
<link rel="stylesheet" href="assets/css/styles.css?v=5">
<script src="assets/js/app.js?v=5" defer></script>
```

The footer shows the current build marker (`v2.2`, `<meta name="ptp-build">`), which is the quickest way to confirm you're looking at a fresh deploy.

## Project structure

```
.
├── index.html                 # the whole page
├── 404.html                   # styled not-found page
├── assets/
│   ├── css/styles.css         # design tokens + all sections
│   ├── js/app.js              # UI interactions + demo engine
│   └── img/
│       ├── favicon.svg, og.png
│       └── dest/              # destination + photo-band JPEGs
├── scripts/dev-server.mjs     # zero-dependency preview server
├── .github/workflows/deploy.yml
├── robots.txt · sitemap.xml
└── package.json
```

## Make it yours

| What | Where |
| --- | --- |
| Colours, radii, fonts, spacing | `assets/css/styles.css` → `:root` and `[data-theme="light"]` |
| Headlines and copy | `index.html` (sections are commented) |
| Demo itineraries | `assets/js/app.js` → `TRIPS` |
| Destinations (photos + data) | `index.html` → `#destinations`; swap files in `assets/img/dest/` |
| The guide + app screens | `index.html` → `#guide`, `#app` |
| Coverage, traction, vision | `index.html` → `.coverage`, `.stats`, `#vision` |
| Hero photo + scroll motion | `index.html` → `.hero__photo`; `assets/js/app.js` → scroll motion |
| Prices | `index.html` → `#pricing` (`data-monthly` / `data-yearly`) |
| App Store buttons | `index.html` → `#waitlist .store-btns` (currently "coming soon" toasts) |
| Links | footer, nav, socials, `mailto:` |
| Social image | replace `assets/img/og.png` (1200×630) |

### Before going live

This is a **concept product/investor site**. The traction numbers, city counts, pricing and the `investors@ptp.travel` address are illustrative placeholders. Replace them with real figures and claims before pitching, and wire the notify form to a real provider (it currently validates and shows a success state locally).

Investor claims to verify/update before sharing: the raise ("seed round"), coverage ("142 cities · 31 countries · 6 languages"), live feature scope in the FAQ, and all traction stats.

## Browser support

Evergreen Chrome, Edge, Safari and Firefox. Uses `color-mix`-free tokens, `backdrop-filter`, CSS grid, `IntersectionObserver`, `IntersectionObserver`-driven reveals and canvas — all with graceful fallbacks. With JavaScript disabled the page still renders in full (only the preloader is suppressed); the demo simply shows its default Kyoto day.

## Photography

The destination cards and the full-bleed photo band use real, freely licensed photography from Wikimedia Commons. Files are resized and recompressed (destination cards 900px wide, band 2000px wide) and live in `assets/img/dest/`. Each photo remains under its original license; the rest of the site is private.

| File | Subject | Author | License | Source |
| --- | --- | --- | --- | --- |
| `kyoto.jpg` | Torii path, Fushimi Inari, Kyoto | Basile Morin | CC BY-SA 4.0 | [Commons](<https://commons.wikimedia.org/wiki/File:Torii_path_with_lantern_at_Fushimi_Inari_Taisha_Shrine,_Kyoto,_Japan.jpg>) |
| `lisbon.jpg` | Lisbon rooftops and the Tagus | Deensel | CC BY 2.0 | [Commons](<https://commons.wikimedia.org/wiki/File:Lisbon_(36831596786)_(cropped).jpg>) |
| `reykjavik.jpg` | Downtown Reykjavík and Hallgrímskirkja at night | O. Pálsson | CC BY 3.0 | [Commons](<https://commons.wikimedia.org/wiki/File:August_Night_In_Reykjavik_Iceland_(59547682).jpeg>) |
| `marrakech.jpg` | Djemaa el-Fna, Marrakech, at dusk | Boris Macek | CC BY-SA 3.0 | [Commons](<https://commons.wikimedia.org/wiki/File:Djemaa_el_Fna.jpg>) |
| `amalfi.jpg` | Amalfi Coast above the sea | Bruno Rijsman | CC BY-SA 2.0 | [Commons](<https://commons.wikimedia.org/wiki/File:Amalfi_Coast_(Italy,_October_2020)_-_75_(50558355441).jpg>) |
| `banff.jpg` | Moraine Lake and the Valley of the Ten Peaks | David Zhang | CC BY-SA 2.0 | [Commons](<https://commons.wikimedia.org/wiki/File:Moraine_Lake_Sunrise2.jpg>) |
| `wanderer.jpg` | Solo hiker overlooking a valley (photo band) | Emily Mesner / NPS | Public domain | [Commons](<https://commons.wikimedia.org/wiki/File:Taking_in_the_View_(e26bb435-bd6e-4fe3-92de-a6f7e8c155d8).JPG>) |

Attribution is also shown in the site footer. If you swap any image, update both the footer credit line and this table.

## License

Private project — all rights reserved.
