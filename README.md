# Dhara: campaign website (Phase 1)

Sponsor-ready site for **Dhara: Gaumukh to Gangasagar**, the 2027 Ganga cycling expedition.

## Run it

```bash
npm install
npm run dev      # http://127.0.0.1:5173
npm run build    # production files in dist/
```

## Where to edit

- **All expedition facts** (route, stages, stops, tiers, state legs, budget, contacts): `src/data.js`
- When a State-Leg is sold, set `available: false` on that leg in `src/data.js`.
- Text sections: `index.html`
- Colours and layout: `src/style.css`
- 3D hero (wheel, river, mountains): `src/hero.js`
- 3D route journey (terrain, river, camera): `src/journey.js`

## Switches: `src/config.js`

- **Donations:** set `DONATE.open = true` and paste the payment page links:
  - `indiaUrl`: a hosted payment page that takes any amount and emails receipts (for example a Razorpay Payment Page).
  - `internationalUrl`: a page run by an FCRA-registered partner or a platform that may legally accept foreign money.
  A tab with no link keeps showing "Giving opens soon" and the notify box.
- **Raised so far:** update `DONATE.raised` (rupees) and `DONATE.updated` by hand. The progress bar follows.
- **Forms:** set `FORMS.endpoint` to any service that accepts a JSON POST (Formspree, Web3Forms, Getform, a Google Apps Script web app). Put any key it needs in `FORMS.extra`. Left empty, the forms open the visitor's email app instead.

## Hindi

- The toggle in the menu switches language. `?lang=hi` or `?lang=en` in the link opens that language. Phones and browsers set to Hindi open in Hindi.
- Translations are in `src/hi.js`, keyed by the exact English text. To change a translation, edit the right-hand side and keep HTML tags as they are. If you change an English sentence in `index.html` or `src/data.js`, update its key in `src/hi.js` too; otherwise that sentence stays in English.
- Hindi text and the Devanagari font load only when Hindi is used, so English visitors do not pay for them.

## Still open

- Donations stay off until the receiving entity, receipts and FCRA route are decided.
- Team photos, expedition photos and a proper share image (`public/og-image.jpg`, currently the logo) are placeholders.
- Terrain in the 3D route is stylised, not survey data. Waypoint coordinates are approximate.

## Deploy

Live at https://growthwise2-lgtm.github.io/Dhara/

Every push to `main` runs `.github/workflows/deploy.yml`: GitHub builds the site and publishes `dist/` to GitHub Pages (Settings → Pages → Source: GitHub Actions). The site is built for the `/Dhara/` path (see `vite.config.js`). For a custom domain or another host, build with `BASE=/ npm run build` and upload `dist/`.
