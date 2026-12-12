# Design tokens

**Direction (Dec 12, 2026): "After hours at the firm."** Every page opens on a night ground: deep graphite with wine and amber lanterns, a faint grain, and a lit grid tilting away underneath. Paper sections rest between the night ones. Amber is the light: numbers, the live dot, the serif accent on dark. The signature is the Flow Board, a small firm drawn in code where jobs travel Spot, Own, Chase and Check. Code-drawn only. No photographs of people.

The ground alternates. Night opens every page. Burgundy is a full band, not a thin accent. Paper is the light rest. Amber marks the numbers.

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

Amber is for large type on graphite or burgundy. It is not small text on paper. Do not add indigo or purple. Glow is amber or wine only, soft, and never behind body text.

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

## Night ground (v2)

| Piece | Rule |
| --- | --- |
| `PageHero` | Every inner page opens with it: eyebrow, one big line with one serif phrase, a one-line sub, optional aside panel |
| `Lanterns` | Three slow blurred lights, grain, and a pointer glow (fine pointers only). Decorative, `aria-hidden` |
| Diorama floor | A lit amber grid in perspective under each dark opening |
| Glass panel | `rgba(33,31,29,.74)` to `rgba(15,14,13,.86)`, 1px amber hairline at 22% alpha, 26px radius |
| Paper card | `#FBFAF7` to `#F0ECE4`, 24px radius, wine-to-amber top rule that grows on hover, serif italic numeral |

## The Flow Board

- Code-drawn canvas: jobs ride a road through Spot, Own, Chase and Check. Three layouts: XL (960px+), wide, and tall (under 560px).
- One lever: "No method" or "Spot, Own, Chase, Check". With no method, jobs stall at Own and Chase and go quiet. Click a red job, or the button, to give it an owner.
- Always labeled "Sample board" and "Illustrative. Not client data."
- Pauses offscreen and when the tab is hidden. Reduced motion draws one still frame. The chronicle is a plain list, not a live region.
- Logic lives in `lib/flow/sim.ts` and is tested in `tests/flow.test.ts`.

## Motion

Transform and opacity only. Lanterns drift for 19–28s. Hero copy eases up as you scroll where scroll timelines are supported. Reveals play once. `prefers-reduced-motion` stops all of it.
