# Marketing design system v3: light, editorial, gallery-like

Source of truth: the complete product spec (Parts 3 to 8). Where this file and an older brief disagree, the spec wins.
Principle: **simplicity is the ultimate sophistication.** White space is the main design element. Photography persuades; typography talks. Ask of every element: does it help a hungry visitor book? If not, remove it.

Wrapper class: `.site`. (`.marketing` is the retired dark v2 and is deleted once Phases 2 to 5 replace its pages.)

## Colour (tokens in `app/globals.css`, never raw hex in components)

| Token | Hex | Use | Contrast |
|---|---|---|---|
| `paper` | #FAFAF8 | page background (near-white, not cream) | |
| `paper-2` | #F2F1EC | the rare panel, max 2 per page | |
| `ink` | #141210 | headings, primary text and buttons, footer and pricing background | 17.88 on paper |
| `ink-2` | #57534E | body and secondary text | 7.30 on paper, 6.75 on paper-2 |
| `ink-3` | #8A857E | captions only (large or non-essential) | **3.50 on paper: fails AA for small text** |
| `line` | #E7E5E0 | hairlines, input borders | |
| `saffron` | #C2410C | the ONLY accent, under 3% of any screen | 4.96 on paper, 4.58 on paper-2, 3.61 on ink (large text only) |
| `paper-on-ink` | #F5F3EE | text on ink sections | 16.85 on ink |

Deviation from the spec, on purpose: the chapter label ("01 — HOW IT WORKS") is specified as ink-3 but is 13px text, which would fail AA. It uses `ink-2` (`.chapter`). ink-3 stays for photo captions and decoration only.
No gradients (except a photo scrim where text sits on a photo; avoid that layout).

## Type (self-hosted via `next/font`)

- Display: Instrument Serif (Regular + Italic). H1, H2, big statements only. The italic is ONE saffron word per headline (`<em>` inside `.site`).
- Text and UI: Geist 400/500/600. Mono: Geist Mono, only for booking refs and chapter numbers.
- H1 96/96 to 52/54, H2 60/64 to 38/42, H3 28/34 to 22/28 (Geist 500), lead 22/34 to 19/30, body 17/28, small 14/22. Paragraph max 62ch.

## Layout

Container 1200px, gutters 24 (mobile) / 40 (desktop), 12 columns, 24px gaps. Sections 160px top and bottom (96 mobile). One idea per section, one primary action per viewport.
Radius: photos 20, inputs 14, buttons and chips pill. No shadows except the floating receipt (`.receipt-shadow`).

## Components (classes in globals.css)

`.btn` (ink pill, arrow nudges 2px), `.btn-line`, `.link-draw` (saffron underline draws in), `.chip` (aria-pressed / aria-checked = ink), `.field` (56px, label above, saffron focus ring), `.chapter`, `.h1 .h2 .h3 .lead`, `.on-ink` (inverts buttons inside ink sections).

## Motion (restraint)

Allowed: scroll reveal (opacity 0 to 1, y 16 to 0, 500ms, once, 60ms stagger), hero photo crossfade, rotating placeholder in the craving input, header hides on scroll down, accordion height, button arrow nudge, the receipt printing in line by line once.
Not allowed: marquee, cursor effects, parallax, Ken Burns, grain, smooth-scroll hijacking, loaders, auto-playing carousels, confetti. Reduced motion shows final states.

## Brand mark

A service bell (dome, base line, button dot). 1.75px line, rounded caps, the dot is saffron. `components/brand/logo.tsx`: `Logo`, `BellMark`, `mono` variants. `app/icon.svg`, `app/apple-icon.tsx` (180px PNG, generated), `app/favicon.ico`. Placeholder branding: [CLIENT TO CONFIRM].

## Photography

Food, table settings and kitchen objects ONLY. No people, faces, hands, silhouettes or reflections. No logos or text. Natural warm daylight, neutral surfaces, one consistent grade. Unsplash or Pexels licence only, downloaded to `/public/images/`, logged in `CREDITS.md`. Never ship placeholders.

## Ban list (any occurrence = fail)

People or body parts in images; placeholder image boxes; gradients, glows, glass cards, neon, particles; marquees, carousels, parallax, cursor effects; emoji in UI; fake stats or reviews; icon-in-a-box card grids; a second accent colour; Fraunces / Plus Jakarta / cream; dotted leaders, torn paper, kanga borders, steam wisps; a section with the same layout as the previous one.

## Page and section map

Routes, copy and SEO fields are in the spec, Parts 4 to 7. Home sections: Hero (craving input), Promise, 01 No occasion required, 02 Our signature, 03 How it works, 04 Ingredients your way (the single paper-2 panel), 05 Honest pricing (ink, with the receipt), 06 Occasions, 07 Questions, Final CTA.
Unknowns live in `lib/site-config.ts` marked `[CLIENT TO CONFIRM]`. Never invent reviews, ratings, counts, years, press or chef names.

## Legacy cleanup (done in Phase 5)

- The dark v2 tokens and classes, `components/marketing/*` and the `(marketing)` route group are deleted. Nothing references them.
- Admin switches from the legacy `admin-*` class aliases to the shadcn token names in Phase 6.
