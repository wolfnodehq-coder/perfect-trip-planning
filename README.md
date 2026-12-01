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

GitHub Pages serves HTML with `Cache-Control: max-age=600`, so an open tab can keep showing the previous build for up to ten minutes after a deploy. The stylesheet and script are referenced with a version query (`?v=3`). **Bump it whenever you edit `styles.css` or `app.js`** so returning visitors fetch the new files immediately:

```html
<link rel="stylesheet" href="assets/css/styles.css?v=3">
<script src="assets/js/app.js?v=3" defer></script>
```

The footer shows the current build marker (`v2.0`, `<meta name="ptp-build">`), which is the quickest way to confirm you're looking at a fresh deploy.

## Project structure

```
.
├── index.html                 # the whole page
├── 404.html                   # styled not-found page
├── assets/
│   ├── css/styles.css         # design tokens + all sections
│   ├── js/app.js              # UI interactions + demo engine
│   └── img/favicon.svg, og.png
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
| Destinations (art + data) | `index.html` → `#destinations`; each card has its own inline SVG |
| The guide + app screens | `index.html` → `#guide`, `#app` |
| Coverage, traction, vision | `index.html` → `.coverage`, `.stats`, `#vision` |
| Prices | `index.html` → `#pricing` (`data-monthly` / `data-yearly`) |
| App Store buttons | `index.html` → `#waitlist .store-btns` (currently "coming soon" toasts) |
| Links | footer, nav, socials, `mailto:` |
| Social image | replace `assets/img/og.png` (1200×630) |

### Before going live

This is a **concept product/investor site**. The traction numbers, city counts, pricing and the `investors@ptp.travel` address are illustrative placeholders. Replace them with real figures and claims before pitching, and wire the notify form to a real provider (it currently validates and shows a success state locally).

Investor claims to verify/update before sharing: the raise ("seed round"), coverage ("142 cities · 31 countries · 6 languages"), live feature scope in the FAQ, and all traction stats.

## Browser support

Evergreen Chrome, Edge, Safari and Firefox. Uses `color-mix`-free tokens, `backdrop-filter`, CSS grid, `IntersectionObserver`, `IntersectionObserver`-driven reveals and canvas — all with graceful fallbacks. With JavaScript disabled the page still renders in full (only the preloader is suppressed); the demo simply shows its default Kyoto day.

## License

Private project — all rights reserved.
