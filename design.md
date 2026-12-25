# Design System: Driveline (Self-Contained Hybrid Luxury Platform)

## Brand Identity
- **Name:** Driveline
- **Positioning:** Private collector showroom & bespoke classic grand touring atelier — uniting museum-grade acquisitions and curated driving experiences under one roof.
- **Voice:** Quiet authority, provenance-led, archival precision, unhurried editorial restraint.

## Color Palette
- **Primary Background:** Warm Alabaster (`#F7F5F0`)
- **Surface / Card:** Crisp Ivory (`#FFFFFF`) with `1px solid #E2DDD5` border
- **Subtle Surface / Secondary Wells:** Linen Cream (`#EFECE5`)
- **Dark Accent / Hero / Footer:** Deep British Racing Green (`#0D261C`)
- **Dark Elevated Surface:** Heritage Pine (`#143628`)
- **Primary Text:** Charcoal Ink (`#181818`)
- **Muted Text / Specs:** Warm Slate (`#5C5A55`)
- **Metallic Accent:** Brushed Brass (`#B8965A`)
- **Brass Highlight:** Antique Gold (`#CCA96E`)
- **Border Hairline:** Warm Parchment (`#E2DDD5`)

## Typography
- **Display / Headings:** `Cormorant Garamond` (`500`, `600`, `Italic`) — used for editorial headlines, vehicle model names, section titles, and hero typography with tight refined tracking.
- **Body / UI:** `Plus Jakarta Sans` (`400`, `500`, `600`) — used for navigation, descriptions, forms, buttons, and UI controls.
- **Specs / Chassis / Pricing:** `JetBrains Mono` (`400`, `500`, `600`, tabular-nums) — used for chassis numbers, displacement, horsepower, production years, pricing, daily tariffs, and reservation pass references.

## Local & Frontend-Only Rules
1. **Local Assets Only:** All vehicle photography must be stored locally in `/public/images/vehicles/` and referenced via relative paths (`/images/vehicles/...`). Never use external stock URLs.
2. **Client-Side State:** Use React state and `localStorage` for saved favorites (`Saved Garage`), viewing dossier digital passes, rental date availability checks, and bespoke booking confirmations. Zero external backend APIs.
3. **Hybrid Intent Separation:** Use distinct status pills with sharp typographic clarity:
   - `PRIVATE TREATY` (Acquisition only — Deep British Racing Green tint)
   - `BESPOKE RENTAL` (Touring rental only — Brushed Brass tint)
   - `SHOWROOM & RENTAL` (Hybrid — Dual-accent Warm Alabaster / Brass hairline)
   And a tabbed sticky conversion widget on detail pages adapting cleanly to `SALE`, `RENTAL`, or `HYBRID`.

## Motion & Craft Principles
- Restrained, weighted editorial easing (`[0.22, 1, 0.36, 1]`) evoking coachbuilt doors and archival folios.
- Subtle image scale-on-hover (`1.03`), hairline border brightening, and crisp Framer Motion `AnimatePresence` transitions for drawers, tabs, and confirmation passes.
- Accessible contrast across light alabaster and deep British Racing Green surfaces, visible focus rings in Brushed Brass, and semantic HTML landmarks.
