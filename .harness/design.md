# Design

One look for the whole app: **a card box at dusk**. Dark plum surfaces frame the app, collections are kept in a box with colored dividers, and learned flashcards light up a star.

The user approved this look on 2026-12-27. Agree changes to it with them first.

## Color

All colors are in `src/styles/color.scss`.

| Name | Used for |
| --- | --- |
| Dusk (`$dusk…`) | Navbar, landing hero, study mode |
| Orchid (`$primary…`) | Buttons, links, focus |
| Marigold (`$star`) | The star, learned flashcards, the landing page's sign-in. Nothing else, so that it keeps meaning "learned". |
| Tones (`$tones`) | Group colors. A tone class (`.pink`, `.green`, `.yellow`, `.blue`) sets `--tone`, `--tone-soft`, `--tone-line` and `--tone-ink` for everything inside it. |
| `$danger` | Deleting, invalid fields |

- A collection's page and its study mode take the tone of its group. Without a group, for example for visitors, the default orchid tone applies.
- Text on `--tone` is `$ink`; text on `--tone-soft` is `$ink` or `--tone-ink`.
- No gradients between hues.

## Type

- **Gabarito** (`$font-display`, through the `display-font` mixin): titles, tabs, counts, the main text of a flashcard.
- **Atkinson Hyperlegible Next** (`$font-text`): everything else. It keeps similar letters apart, which matters on flashcards.
- Both cover Polish. Japanese falls back to system fonts.

## Building blocks

| Block | Where | Notes |
| --- | --- | --- |
| Page | `.page`, `.page-title` | Every page except the landing page |
| Divider | `.divider-tab` on `.divider-body` | A group on the home page, the header of a collection |
| Deck | `collection-group.component.scss` | A collection on the home page. Its cards spread on hover. |
| Flashcard | `.flip-card` with `.flashcard` faces | Front is white, back has the soft tone. `.flashcard-large` is for study mode. |
| Form | `.form-outer-container` | Labels above fields, main button at the bottom right |
| Buttons | `.button`, with `-secondary`, `-danger`, `-star`, `-on-dusk`; `.button-link`; `.icon-button` | One `.button` without a suffix per area. An icon button needs an `aria-label`. |
| Icon | `<span class="icon icon-edit">` | Takes the text color. New icons: see `icon.scss`. |
| Night sky | `.night-sky` | Landing hero and study mode only |
| Colored edge | `top-band` mixin | Instead of `border-top`, which tapers at round corners |

## Flipping

- Clicking a card anywhere flips it, except on its buttons or when selecting text (`isFlipClick`).
- `.flip-card-trigger` is the keyboard's way to flip. Keep it first inside `.flip-card`.
- Both faces share one grid cell, so a card is as tall as its longer side. Do not set heights with code.
- The hidden face is `inert`, so that its buttons cannot be reached.

## Motion

Movement comes from cards: they turn, are dealt (`.deal-animation-enter`), spread or slide past. Keep it under 0.6 s, start it from something the user did or from a page opening, and do not loop anything except the loader. Reduced motion is handled in `animations.scss`.

## Logo

`src/assets/logo.svg`: two cards, the front one marigold with a dusk star. `favicon.ico` is drawn from it. The name next to it is set in Gabarito, without an emoji.
