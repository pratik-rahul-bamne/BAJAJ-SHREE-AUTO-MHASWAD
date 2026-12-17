# PROJECT_PLAN.md — BAJAJ SHREE AUTO, MHASWAD

**Frontend Architecture Refactor & Design System**  
**Developed by:** FixProbs Technologies

---

## 1. Architecture Summary

Refactors the monolithic single-file HTML prototype (`bajaj_shree_auto_chetak_electric_mhaswad.html`) into a modular, production-ready **Next.js 15 (App Router) + TypeScript + Tailwind CSS v4 + Framer Motion** frontend architecture:

- **Decoupled Assets:** All 6 embedded base64 JPEGs and reference artwork extracted into `public/assets/studio/` and `public/assets/brand/` (eliminating ~640 KB of inline HTML bloat and enabling Next.js image optimization).
- **Theme & Design Tokens:** Luxury Pure Black & Gold Studio aesthetic (`#000000`, `#050507`, `#0d0d10`, Gold `#facc15` / `#eab308`, Crisp White `#f8fafc`) with 3D perspective transforms, specular card glare, gyroscope energy canvas, and reduced-motion safeguards.
- **State & Bilingual Support:** Dedicated `LanguageContext` (`EN` / `मराठी`) and `BookingContext` (global `BookingModal` trigger).
- **No Test-Drive Policy:** Strictly omits test-drive flows per `Requirements/Other requirements.txt`.

---

## 2. Folder & Component Structure

```text
public/assets/
├── brand/        # shree-auto-crest.png (transparent circular) & .jpg
├── studio/       # chetak-gold-hero.jpg, chetak-exploded.jpg, chetak-3502-studio.jpg,
│                 # chetak-3503-studio.jpg, chetak-cockpit.jpg, chetak-lineup.jpg
└── references/   # Original WhatsApp promotional posters & emblem

src/
├── app/
│   ├── layout.tsx              # Self-hosted Inter, Manrope, Noto Sans Devanagari + Providers + JSON-LD
│   ├── globals.css             # Design tokens, 3D keyframes, glare & turntable CSS
│   ├── page.tsx                # Flagship 9-section Chetak Electric experience
│   ├── models/
│   │   ├── page.tsx            # Dedicated Chetak 35 Series catalogue & comparison
│   │   └── [slug]/page.tsx     # Dedicated model detail pages (chetak-3502, chetak-3503)
│   ├── finance/page.tsx        # Dedicated Dhamaka Offer & 4-slider EMI Estimator
│   ├── contact/page.tsx        # Branches, contact directory, Google Map & Enquiry Form
│   ├── api/enquiry/route.ts    # Validated POST endpoint (honest SMTP check + WhatsApp handoff)
│   ├── sitemap.ts & robots.ts  # SEO metadata routes
├── context/
│   ├── LanguageContext.tsx     # Bilingual EN / मराठी state
│   └── BookingContext.tsx      # Global Booking & Price Enquiry Modal state
├── data/
│   ├── dealership.ts           # Owner, both Mhaswad branches, team contacts, WhatsApp builders
│   ├── models.ts               # Data-driven Chetak 3502 & 3503 specs, hotspots, performance
│   └── translations.ts         # EN / मराठी copy dictionary
└── components/
    ├── layout/                 # Navbar, Footer, FloatingWhatsApp
    ├── motion/                 # Card3D, Reveal3D
    ├── sections/               # Hero3DCanvas, StudioShowcase3D, ExplodedEngineering,
    │                           # PerformanceSpecs, ModelsComparison, SmartCockpit,
    │                           # FinanceSection, ShowroomContact
    ├── modals/                 # BookingModal
    └── forms/                  # EnquiryForm
```
