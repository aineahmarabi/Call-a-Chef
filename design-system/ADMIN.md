# Admin design system: "Shopify-grade, quietly peculiar"

Status: tokens in place; screens are rebuilt in Phases 6 to 8. Accent is **saffron #C2410C** (shared with the marketing site), only on the logo dot, focus rings, the new-booking dot and the revenue chart line. Target: the polish and calm of the Shopify admin (Polaris), plus a few signature touches of our own.
Tokens live in `app/globals.css` using **shadcn variable names**, so shadcn components theme automatically. Components use tokens, never raw hex.

## 1. Foundation

- Components: shadcn/ui (button, input, select, popover, calendar, dropdown-menu, dialog, sheet, tabs, badge, tooltip, avatar, separator, skeleton, checkbox, command, sonner, scroll-area, toggle-group, chart). Hand-rolled primitives are deleted once the shadcn equivalent is in.
- Charts: Recharts via the shadcn chart component. Kanban: @dnd-kit. Palette: cmdk. Toasts: sonner. Icons: lucide-react (admin only).
- No native `<select>` or `<input type="date">`. Skeletons, not spinners, for page loads.
- No developer-style explanatory copy in the UI. Use a tooltip ⓘ only where it is really needed.

## 2. Type

**Geist** (the "Inter or Geist" option; we use Geist everywhere so the whole product is one superfamily) + **Geist Mono** for booking refs. Base 13–14px (`.admin`). Page titles 20px/600, section titles 14px/600. `tabular-nums` (`.tnum`) on all money and numbers. **No serif in the admin.**

## 3. Colour

Light: canvas `#F1F1F1`, card `#FFFFFF`, sidebar `#EBEBEB`, text `#303030`, muted `#616161`, border `#E3E3E3`.
Dark: canvas `#1A1A1A`, card `#262626`, sidebar `#1F1F1F`, text `#E3E3E3`, muted `#A8A8A8` (added), border `#333`.

| Pair | Ratio |
|---|---|
| text on canvas (light) | 11.69 |
| text on card (light) | 13.20 |
| muted on card / canvas / sidebar (light) | 6.19 / 5.48 / 5.20 |
| white on primary button | 14.35 |
| text on canvas (dark) | 13.56 |
| text on card (dark) | 11.79 |
| muted on card (dark) | 6.36 |
| dark on white primary (dark) | 17.40 |

**Brand ember `#FF5A1F` appears in exactly four places:** the logo mark, the "new" notification dot, the focus ring, and the dashboard revenue chart line. Nowhere else. (ember on `#1A1A1A` is 5.58:1, so the ring and dot are visible in dark mode; the ring is 2px so it also clears 3:1 on white.)

Status dots (with a text label, never colour alone): new = blue, menu agreed = violet, shopping list sent = amber, chef assigned = teal, completed = green, cancelled = grey. Deltas are text only: `positive` / `negative` (no fills).

## 4. Surfaces

- **Cards** (`.surface`): 12px radius, no border, shadow `0 1px 0 rgba(0,0,0,.07), 0 0 0 1px rgba(0,0,0,.06)`. They sit directly on the grey canvas and are **never nested**. Inside a card use hairline separators.
- **Primary button** (`.btn-primary`): near-black gradient `#3A3A3A → #2A2A2A`, white text, bevel `inset 0 1px 0 rgb(255 255 255/.2), 0 1px 0 rgb(0 0 0/.4)`. In dark mode it flips to white with dark text.
- **Secondary** (`.btn-secondary`): white, 1px border, soft bevel.
- Spacing: 4px base. Card padding 16. Gaps 16. Content max-width 1200px (bookings table may go full width).
- Control height 32px (compact, Polaris-like); touch targets 44px on mobile via padding.

## 5. Motion

150–200ms ease-out only: hover, sheet/dialog enter, tab underline slide, and a one-time number count-up on the dashboard. Reduced motion respected (count-up shows the final value).

## 6. Shell

- **Top bar** (`--topbar` `#1A1A1A`, 56px): logo mark + "Call a Chef" left; centred ⌘K search pill; bell with an ember dot when `new` bookings exist; avatar dropdown (email, theme toggle, sign out).
- **Sidebar** (240px, `--sidebar`): 13px icon + label. Active item: white background, 600 weight, soft shadow, 3px dark rounded indicator on the left. Count badge for `new` beside Bookings. "Insights" group for Reports, Settings pinned to the bottom. Collapses to icons; a sheet on mobile.
- Nav order: Dashboard, Bookings, Customers, Chefs, Dishes, Insights › Reports, Settings.
- Page header: breadcrumb/back + title left; one dark primary action and a "More actions ▾" dropdown right.

## 7. Signature touches (ours, kept small)

- **"Today's service" rail** on the dashboard: today's bookings as tickets on a kitchen pass.
- **One-sentence human summary** under the greeting, each phrase linking to a filtered view.
- **Context-aware "Next step"** primary button on a booking.
- **Pipeline strip** and 5-step stepper that share one status vocabulary.

## 8. States & behaviour

Content-shaped skeletons everywhere. Empty states: a small original line-art SVG, one sentence, one action. Dark sonner toasts at bottom centre. Tooltips on every icon-only button. Shortcuts: `N` new booking, `/` search, `⌘K` palette. Fully usable at 375px: tables become stacked rows; the detail page's side column moves below the main one.

## 9. Money rules (critical)

Labour = revenue. Ingredients are pass-through and are never counted as revenue. Always shown separately in UI, PDFs, reports and CSVs. All amounts integer KES.

## 10. Checklist (run per screen)

- [ ] Light and dark both reviewed at 375px and 1440px
- [ ] Ember appears only in the four allowed places
- [ ] No nested cards; hairline separators inside cards
- [ ] Every icon-only button has a tooltip and an aria-label
- [ ] Skeleton, empty, error states present
- [ ] Money and counts use tabular-nums; refs use Geist Mono
- [ ] Keyboard: focus ring visible, dialogs trap focus, Esc closes
