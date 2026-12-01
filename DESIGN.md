# Design tokens

Paper is the ground. Graphite is the dark band. Burgundy is the logo, and the only primary. Gold stays on the logo and on the footer period, where it still reads on graphite. It is not a second brand color on paper.

## Color

| Token | Hex | Use |
| --- | --- | --- |
| Paper | `#F3F1EC` | Page ground, cards on a stone edge |
| Stone | `#DAD6CD` | Rules, chips, raised edges |
| Slate | `#686F76` | Secondary text on paper |
| Graphite | `#1F1E1C` | Text, footer, one dark band |
| Burgundy | `#7A1F2B` | Primary pills, the mark |
| Burgundy dark | `#5E1721` | Pressed and hover pills |
| Crimson | `#C2383B` | Form errors, if a form needs one |
| Gold | `#B08A3E` | Logo bar and the footer period only |

Do not add indigo, purple, or a cool gray outside Slate.

## Type

| Role | Face | Notes |
| --- | --- | --- |
| Display | Instrument Serif | Weight 400 only. Italic is the real italic. Do not faux-bold. |
| Interface | Geist | Nav, body, buttons. Body 17px, line-height 1.55. |
| Fallback | Inter | Named in the stack. Not loaded. |

Labels are Geist, uppercase, 12px. A mono face did not earn a third download.

Hero headlines are 64–88px on desktop, line-height 1.08. Section titles are 40–56px, line-height 1.15.

## Space and radius

| Token | Value |
| --- | --- |
| Space | 24px step, with the page gutter `clamp(24px, 5vw, 88px)` |
| Radius | 20px on cards, inputs, and inset photos |
| Pill | 999px on buttons and the header action |

Full-bleed photos have no radius.

## Motion

One hero moment: the job ledger changes once, then holds. Buttons darken on hover and sit 1px down on press. No loops, no glow, no gradient blobs. `prefers-reduced-motion` shows the finished ledger and drops the press shift.
