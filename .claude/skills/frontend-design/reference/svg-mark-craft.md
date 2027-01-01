# SVG mark craft

How to build a logo mark as hand-written SVG, test it and ship it in a static site. This is method only. Shapes, colours and meaning come from the `brand-identity` skill.

## Before any path data

1. Write the idea in one sentence. If it needs two, it is two ideas.
2. Sketch three to five different concepts as rough SVG. Different ideas, not one idea in five colours.
3. Judge them in black on white at 32 px. Colour and motion come later; they cannot rescue a weak shape.
4. Pick one. Then refine geometry.

## File conventions

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 32" role="img" aria-labelledby="mark-title">
  <title id="mark-title">Site name</title>
  <g class="mark__left">...</g>
  <g class="mark__right">...</g>
</svg>
```

- Work on an integer canvas. 64 or 256 units on the short side is enough.
- Pick a unit (2 or 4 on a 64 canvas) and snap sizes and positions to it.
- Coordinates are integers or have at most 2 decimals. `15.99997` hides a misalignment.
- Group by meaning and give each group a class, so CSS can reach the parts.
- When the SVG is inline inside a link, hide it (`aria-hidden="true"`) and name the link instead. Use `role="img"` and a title only when the SVG stands alone.
- An `id` inside an inline SVG must be unique on the page. A mark used twice on one page must not repeat ids; prefer classes.

## Geometry

- Use `<circle>`, `<ellipse>` and `<rect rx>` where they fit. They are readable and easy to adjust.
- Use arcs (`A`) for circular curves so that radii stay exact. A quarter circle as a cubic Bezier uses a handle length of 0.5523 times the radius.
- Put Bezier anchors at the extremes of a curve with handles horizontal or vertical. Few anchors give smooth curves.
- Use exact angles: 0, 30, 45, 60, 90 degrees. An angle of 44 degrees looks like a mistake.
- Reuse a short list of radii and stroke widths. Write the list down.
- Close filled paths with `Z`.
- For a hole, use one path with `fill-rule="evenodd"`. Avoid `<mask>` and `<clipPath>` in the final mark.
- Round shapes overshoot: a circle next to a square of the same height must be 1 to 3 percent taller to look equal.
- A shape that is centred by numbers can look off-centre. Trust the eye, then record the offset.

## Colour

- `fill="currentColor"` for the one-colour mark. It then follows `color` in light and dark with no second file.
- At most one more colour, through a CSS custom property on a class: `.mark__accent { fill: var(--color-accent); }`.
- No gradients, filters, shadows or blend modes in the mark.
- The mark must work in pure black and in pure white before any colour is added.

## Tests

Run all of them on the rendered mark, not in your head.

| Test | Pass when |
| --- | --- |
| 16 px | The idea survives in a favicon. If not, draw a simpler small version: fewer parts, thicker shapes, larger gaps. |
| 32 px | Recognisable at a glance in the header. |
| Large (400 px) | Curves are smooth; junctions have no notches or slivers. |
| One colour | Works in black on white and white on black. |
| Blur or squint | The outline alone is distinct. |
| Mirror | Flipping shows no proportion error you had got used to. |
| Rotation | At 90 and 180 degrees it reads as nothing rude, political or religious, and as no other well-known mark. |
| Stranger | Someone who has not seen the brief can say what it is. |
| Beside the wordmark | Weight and x-height agree with the headline typeface. |
| Still | With motion off, the mark is complete and good. Motion is never part of what makes it readable. |

You cannot clear a trademark. Say so, and tell the owner to search before launch.

## Motion for a mark

- Decide the still state first. That is the logo. Motion is a behaviour on top.
- Move at most one or two parts. Use `transform` with `transform-box: fill-box`.
- Limit the range so a moving part never leaves or touches its container edge.
- Give motion one trigger: the pointer, a page change, or a rare idle moment. Never a constant loop.
- Under `prefers-reduced-motion: reduce` the mark is still.
- A mark that takes part in a page transition needs one `view-transition-name`, and only one element on the page may carry it.

## Favicon and social image

| File | Notes |
| --- | --- |
| `public/favicon.svg` | The small version of the mark. May hold a `<style>` with `@media (prefers-color-scheme: dark)` to switch its colour. |
| `public/favicon.ico` | 32 px fallback for old browsers. |
| `public/apple-touch-icon.png` | 180 by 180, solid background, mark at about 60 to 70 percent of the tile. |
| Open Graph image | 1200 by 630 PNG or JPEG, not SVG. Mark plus title, large type, safe margin of 60 px. |

Link them in `BaseLayout.astro`:

```html
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="icon" href="/favicon.ico" sizes="32x32" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
```

## Clean-up before commit

- Remove editor metadata, comments, empty groups and unused `<defs>`.
- Remove `width` and `height` from an inline SVG that CSS sizes; keep `viewBox`.
- Check the file in both colour schemes.
- Record the construction (canvas, unit, radii, offsets) in a comment at the top of the component, so the next person can change it without guessing.
