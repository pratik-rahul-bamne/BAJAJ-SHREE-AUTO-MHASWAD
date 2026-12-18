# BAJAJ SHREE AUTO, MHASWAD

Production-ready Next.js full-stack application for **Bajaj Shree Auto, Mhaswad**, preserving the exact frontend design of `bajaj_shree_auto_chetak_electric_mhaswad.html` while adding a structured architecture, persistent backend APIs, lead management, rate limiting, and local SEO.

---

## Dealership Details
- **Business:** BAJAJ SHREE AUTO, MHASWAD
- **Owner:** Rupesh Mohite (`7020991008`)
- **Email:** `shreeautomhaswad@gmail.com`
- **WhatsApp:** `https://wa.me/917020991008`
- **Branches:**
  1. **Mayni Chowk Branch:** Satara Pandharpur Road, Near Indian Oil Petrol Pump, Mayni Chowk, Mhaswad.
  2. **Pune-Satara Road Branch:** S. No. 245/1, Pune-Satara Road, Mhaswad, Tal. Man, Dist. Satara – 415509.
- **Note:** Test-drive functionality is intentionally excluded per `Requirements/Other requirements.txt`.

---

## Folder Structure

```text
public/assets/
├── images/        # Extracted studio & vehicle assets (hero-gold, chetak-3502, chetak-3503,
│                  # exploded, cockpit, crest, pulsar-red, pulsar-blue, bajaj-black)
└── references/    # Original promotional posters

data/              # Runtime JSON persistence (gitignored)
├── store.json     # Vehicle inventory, live offer/banner, hashed passcode, session secret & tokenVersion
├── enquiries.json # Saved customer booking & price enquiries (capped at 1,000)
└── audit.json     # Admin security & activity audit log (capped at 200)

src/
├── app/
│   ├── layout.tsx               # Self-hosted Inter, Playfair Display, Devanagari + JSON-LD
│   ├── globals.css              # Editorial theme variables & keyframes
│   ├── page.tsx                 # Main dealership storefront (zero visual UI changes)
│   ├── icon.png                 # Dealership circular app icon
│   ├── manifest.ts              # Web App Manifest
│   ├── robots.ts & sitemap.ts   # SEO crawl & sitemap routes
│   └── api/
│       ├── health/route.ts
│       ├── models/route.ts
│       ├── offers/route.ts
│       ├── enquiry/route.ts     # GET / POST / DELETE enquiries + honeypot + rate limit
│       └── admin/               # login (rate-limited), logout, session, password, reset
├── components/
│   ├── layout/      # Header.tsx, Footer.tsx
│   ├── sections/    # HeroSection, OverviewSection, AboutVisionSection, ModelsCatalogSection,
│   │                # ShowcaseOffersSection, GallerySection, ContactSection
│   └── modals/      # LightboxModal, AdminModal (Bikes, Offers, Enquiries + CSV, Settings), BookingModal
├── context/         # StoreContext.tsx
├── data/            # dealership.ts, defaults.ts, translations.ts
├── lib/             # auth.ts (HMAC session cookie), rateLimit.ts, store.ts (scrypt + JSON store)
└── types/           # dealership.ts
```

---

## Production Setup & Deployment

1. **Install dependencies:**
   ```bash
   npm ci
   ```
2. **Configure environment (`.env.local`):**
   ```bash
   cp .env.example .env.local
   ```
   Set:
   - `NEXT_PUBLIC_SITE_URL`: Live HTTPS domain for OpenGraph, `sitemap.xml`, `robots.txt`, and JSON-LD.
   - `ADMIN_PASSCODE`: Strong initial admin passcode (8+ chars with letters & numbers; replace default before launch).
   - `ADMIN_SESSION_SECRET`: Long random secret (`>= 32` chars) for signing admin session cookies (if omitted, a random 256-bit secret is auto-generated and stored in `data/store.json`).
   - `TRUST_PROXY`: Set `true` only behind a trusted reverse proxy (Nginx / Cloudflare / Vercel) so forwarded client IPs apply to rate limiting.
   - `NEXT_PUBLIC_TURNSTILE_SITE_KEY` & `TURNSTILE_SECRET_KEY`: Optional Cloudflare Turnstile keys for the public enquiry form.
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `ENQUIRY_FROM_EMAIL`, `ENQUIRY_TO_EMAIL`: Optional SMTP credentials for instant email alerts on new enquiries.
3. **Build & Run (Node.js / VPS):**
   ```bash
   npm run typecheck
   npm run build
   npm run start
   ```
   > **Note on Hosting:** On a Node.js host/VPS/Docker volume, data persists under `/data/`. On serverless hosts like **Vercel**, set `ADMIN_SESSION_SECRET` + `ADMIN_PASSCODE` in Vercel Environment Variables and attach **Upstash Redis** (`UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN`, or `KV_REST_API_URL` & `KV_REST_API_TOKEN`) from Vercel Marketplace so inventory, offers, admin credentials, and enquiries persist across serverless instances. Without Redis on Vercel, storage falls back to ephemeral `/tmp` per instance.

---

## Admin Login
- **Username:** `admin`
- **Default Passcode:** `shree` (change immediately in **Admin → Settings** or via `ADMIN_PASSCODE` in `.env.local`).
- **Features:** Add/Edit/Delete inventory, update live Dhamaka Offer & top announcement strip, view/call/WhatsApp/export CSV customer enquiries, and reset defaults.
