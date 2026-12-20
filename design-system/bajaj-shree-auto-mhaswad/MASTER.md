# Design System: Bajaj Shree Auto Mhaswad

Generated via UI/UX Pro Max (`automotive dealership electric vehicle showroom`) and aligned with Bajaj Shree Auto Mhaswad brand tokens.

## Visual Direction & Hierarchy
- **Pattern:** Hero-Centric Automotive Dealership Showroom
- **Primary Conversion Focus:** Clear hero showcase + promotional highlight bar (`EXCLUSIVE OFFERS AT SHREE AUTO`) + direct Enquiry / WhatsApp / Click-to-Call actions
- **Responsive Breakpoints:** Mobile (`390px`), Tablet (`768px`), Desktop (`1440px`), Wide (`2xl:1440px`), zero horizontal overflow
- **Bilingual Support:** English (`en`) and Marathi (`mr`) via `Noto Sans Devanagari` + `Inter Variable` + `Playfair Display`

## Design Tokens
| Token | Value | Role |
|---|---|---|
| `--dark` | `#0D0D0D` | Dark showcase / Admin / Finance / Contact canvas |
| `--dark-elev` | `#1A1A1D` | Elevated cards on dark canvas |
| `--brand-blue` | `#073B91` | Bajaj Blue primary interactive accents & highlight strips |
| `--brand-navy` | `#061326` | Deep navy promotion gradients |
| `--gold` | `#C6922B` | Focus outlines, active badges, accents on dark surfaces |
| `--gold-accessible` | `#9A6B13` | Accessible AA contrast gold accents on light surfaces |
| `--crimson` | `#C81D25` | Primary action CTA buttons & active status pill |
| `--electric-cyan` | `#16C8E5` | Admin published / WhatsApp highlight accents |
| `--cream` | `#F7F3EC` | Primary editorial light canvas |
| `--beige` | `#EFE9DF` | Vehicle photography framing surface |
| `--header-offset` | `7.5rem` | Sticky header `scroll-padding-top` offset |

## Pre-Delivery Accessibility & UX Standards
- Skip-to-content link (`#main-content`) & sticky-header `scroll-padding-top` (`focus-not-obscured`)
- Global `:focus-visible` indicator across keyboard-interactive controls (`focus-states`)
- Shared `useDialogA11y` hook across all modals (`Escape` to close, `Tab` focus trap, focus restoration, background scroll lock)
- `@media (prefers-reduced-motion: reduce)` pauses infinite hero & engineering animations
- WCAG AA text contrast verified on light cards (`#525252` / `#9A6B13` on white) and dark footer (`#A3A3A3` on black)
