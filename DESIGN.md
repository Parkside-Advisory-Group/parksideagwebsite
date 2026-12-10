# Design tokens

The ground alternates. Graphite carries the photograph. Burgundy is a full band, not a thin accent. Paper is the light rest. Amber marks the numbers.

## Color

| Token | Hex | Use |
| --- | --- | --- |
| Paper | `#F3F1EC` | Light bands, the ledger card, the intake card |
| Stone | `#DAD6CD` | Secondary text on graphite |
| Slate | `#686F76` | Secondary text on paper only |
| Graphite | `#1F1E1C` | Hero, footer, dark cards |
| Burgundy | `#7A1F2B` | Primary pills and one full band |
| Burgundy dark | `#5E1721` | Pressed pills and a second dark band |
| Amber | `#E0A23A` | Large numerals, status, and labels on dark |
| Crimson | `#C2383B` | Form errors |
| Gold | `#B08A3E` | Logo bar and the footer period |

Amber is for large type on graphite or burgundy. It is not small text on paper. Do not add indigo, purple, or glow.

## Type

| Role | Face | Notes |
| --- | --- | --- |
| Headlines | Geist 650 | One Instrument Serif italic phrase per headline |
| Accent | Instrument Serif italic | Weight 400 only. Do not faux-bold. |
| Interface | Geist | Nav, body, buttons. Body 17px, line-height 1.55. |
| Fallback | Inter | Named in the stack. Not loaded. |

Desktop headlines run about 72–96px. Section titles run about 42–76px.

## Space and radius

| Token | Value |
| --- | --- |
| Space | 24px step, with the page gutter `clamp(24px, 5vw, 88px)` |
| Radius | 22px on product cards |
| Pill | 999px on buttons, status, and the header action |

Photographs are full-bleed. Product cards carry a layered shadow.

## Motion

The ledger changes once from Stalled to Has an owner, then holds. Prices count up once. The hero photograph shifts on scroll. Cards lift a few pixels on hover. Pipeline cards nudge once. Transform and opacity only. No loops. `prefers-reduced-motion` shows the finished state.

## Rebuild layer (Dec 2026)

`app/styles/owned.css` holds the Stall Check, method, timeline, ladder and closing band. Every selector is scoped to `main.px-home` / `main.px-page` so the older layers cannot override it. Display type is Geist 700 at 44–132px with one Instrument Serif italic phrase; amber marks the accent phrase and every number. Cards carry a layered shadow; the featured rung and the fourth move are full burgundy. Sections rise once as they enter; the Day 0–30 line draws once. `prefers-reduced-motion` shows the finished state.
