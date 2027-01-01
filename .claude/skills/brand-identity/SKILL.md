---
name: brand-identity
description: The visual identity of seeingisbeliev.ing: the eyes mark, colour, type, spacing, motion and voice. Use before designing, restyling or reviewing any page, component, image or animation of this site.
---

# Brand identity: Seeing is Believing

The site is an editorial page of paper and ink that looks back at you. Large serif headlines carry it; a pair of eyes is the only illustration. Everything else is restraint.

The tokens are in `src/styles/global.css`. This file says how to use them. Change both together.

## The idea

- **Seeing is believing.** The work is shown, not described. Pages lead with the thing itself: the project, the number, the result.
- **The eyes watch the visitor.** They follow the pointer, blink, and close when there is nothing to see. They are the one playful element; nothing else on the page competes with them.
- **Paper and ink.** Two colours and one accent. No gradients, no shadows, no cards with rounded corners.

## The eyes

Component: `src/components/Eyes.astro`. Script: `src/scripts/eyes.ts`.

| Rule | Detail |
| --- | --- |
| Shape | Two circles, white with an ink rim, a round pupil and a small glint. Never redraw them as almonds, add lashes or eyebrows, or use a single eye. The "seen" mark on a list row is the same pair, drawn small in one colour: two rings and two pupils. |
| Variants | `logo`: ink pupil, for small sizes. `hero`: accent iris with an ink pupil, for large sizes. |
| States | `open` follows the pointer. `closed` (a flat line) is for pages with nothing to see, such as the 404 page. |
| Where | Once in the header as the logo, once large on the home page inside the headline, once in the footer. No more than one extra pair on any other page. |
| Behaviour | Each eye turns toward the pointer on its own. Before a pointer arrives they look around once and blink twice, then rest: nothing moves by itself for more than five seconds (WCAG 2.2.2). They blink once on each page change. |
| Reduced motion | They do not move or blink. They rest looking down and to the right, toward the text. |
| Accessibility | The SVG is `aria-hidden`. The link or heading around it carries the name. |
| Clear space | Half an eye's width on every side. |

Do not add a second animated illustration. If a page needs emphasis, use type size.

## Colour

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--color-paper` | `#f5f0e6` | `#12110e` | Page background |
| `--color-raised` | `#fbf8f1` | `#1b1a16` | Code blocks, quotes, raised areas |
| `--color-ink` | `#17150f` | `#f0eadc` | Text, rules, focus ring |
| `--color-muted` | `#5c564a` | `#aaa293` | Secondary text, labels |
| `--color-line` | `#d8d0c0` | `#37342d` | Hairlines. Decoration only, never the sole boundary of a control |
| `--color-accent` | `#c2321a` | `#ff6a45` | The iris, link underlines, hover, the current-page dot, `.ing` |
| `--color-visited` | `#875298` | `#a86bc7` | A link the reader has followed: its text, its underline, and the "seen" eyes on a list row |
| `--color-code-string`, `--color-code-name`, `--color-code-value` | green, blue, ochre | lighter green, blue, ochre | Code in posts only. At least 4.5:1 on raised. None is a purple: that hue means "visited" |

Contrast against paper: ink 16.1:1 (light) and 15.7:1 (dark); muted 6.4:1 and 7.5:1; accent 4.9:1 and 6.7:1. All text pairs pass WCAG AA. Paper on accent is 4.9:1, so text on an accent background must be paper-coloured, never ink.

Plum is no second accent. It is a state: it appears only on a link the reader has already followed, never as decoration. It is 5.0:1 on paper in both modes and at least 3:1 against the ink, so a visited link differs from an unvisited one in lightness as well as hue. Seen is the brand's own word, so a visited row in a list also gets the pair of eyes beside its number, looking at the title. The eyes stay when the row is pointed at. Links inside a `<nav>` do not change.

The accent marks one thing per view. If two accent elements sit side by side, remove one. Dark mode follows the system setting through `light-dark()`; there is no toggle. A drawn picture needs a dark file too: `scripts/make-covers.mjs` writes both, and the post page picks one with `<picture>`. That script and the `theme-color` tags in the layout repeat the colour values, because a PNG and a meta tag cannot read a CSS variable: change them together with `global.css`.

## Type

- **Headlines:** Libre Baskerville, weight 400 only, self-hosted. Italic is the emphasis; there is no bold serif. Tight leading (`--leading-tight` for display, `--leading-heading` otherwise) and slight negative tracking.
- **Body and interface:** Helvetica Neue, then Helvetica, Arial, the system sans. Weights 400 and 500.
- **Labels:** the `.u-label` utility: small, uppercase, tracked, muted. Use it to name a section or a field, never for a sentence.
- **Scale:** `--text-xs` to `--text-display`. Do not write a font size that is not a token.
- **Measure:** body text runs 45 to 75 characters a line (`--prose-width`).

```css
/* Good: a headline uses the scale and the display face. */
.project__title {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  line-height: var(--leading-tight);
}

/* Bad: a size, weight and colour outside the system. */
.project__title {
  font-size: 38px;
  font-weight: 700;
  color: #333;
}
```

## Space and layout

- One scale, `--space-1` to `--space-9`. Sections are separated by `--space-8` or `--space-9`; related items by `--space-2` to `--space-5`. Things that belong together sit closer than things that do not.
- Content sits in `.u-wrap`. Text aligns to the left edge of the wrap on every page, so the eye finds one strong vertical line.
- Lists of projects and posts are ruled rows (`EntryList.astro`), not cards. A full-ink rule opens a list; hairlines divide its rows.
- Corners are square, except circles (eyes, portrait, the current-page dot).

## Motion

- Interface feedback takes `--duration-fast` (150 ms); layout movement `--duration-base` (300 ms) with `--ease-out`.
- Page changes use the browser's cross-document view transitions, written in `global.css`: the page fades and rises, a title glides from a list row to the heading of its page, and the logo blinks. No script takes part.
- Animate `transform` and `opacity` only.
- With `prefers-reduced-motion: reduce`, nothing moves: no tracking, no blink, no page transition.

## Voice

Plain English, first person, short sentences. Say what was done and what came of it, with the number if there is one. No superlatives. The motto appears once on the home page and is echoed in the footer ("Seen enough? Say hello.") and on the 404 page ("Nothing to see here."). New copy may play on seeing and looking, once per page at most.

## Finish gate

Before a design change is done, answer yes to each:

1. Is there one focal point in the first screen, and is it the right one?
2. Does every colour, size and gap come from a token?
3. Is the accent used once per view?
4. Do the eyes still have nothing competing with them?
5. Does it hold at 360, 768, 1280 and 1920 pixels wide, in light and dark?
6. Does every text pair pass AA, and does every control show focus?
7. Is the page still at Lighthouse 100?
