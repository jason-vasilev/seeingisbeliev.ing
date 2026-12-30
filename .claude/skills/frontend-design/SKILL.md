---
name: frontend-design
description: Creative direction method for distinctive editorial web design. Type-led layout, restraint, one accent, motion with purpose, SVG marks and cheap SVG animation, pointer-following effects. Use when you design a new page, component, logo mark or animation, or reshape an existing one. For this project's own identity rules, load the brand-identity skill as well.
---

# Frontend design

This skill is the method. It does not hold the project's colours, logo or voice; those are in the `brand-identity` skill and win over anything here. The stack is fixed: static HTML, plain CSS, small vanilla scripts. No animation library, no smooth-scroll library, no WebGL, no preloader.

## Plan before you build

Write a short plan first. Four parts:

1. **Subject.** What the page is about, who reads it, and its one job.
2. **Tokens.** 4 to 6 named colours, the typefaces and their roles, the spacing scale.
3. **Layout concept.** One sentence and an ASCII wireframe. Say what is left-aligned, what leads and what is quiet.
4. **The one memorable thing.** A single idea that comes from the subject. Everything else stays disciplined.

Then test the plan: would you produce the same plan for any other portfolio? Change every part where the answer is yes. A direction such as "editorial, paper and ink" is common. Chosen on purpose, it must be carried by specific decisions (this typeface at this size, this grid, this mark), because the direction alone will not make the page distinct.

## Type-led layout

Typography carries the personality. Treat the headline as the main visual.

- Set a clear scale with large jumps between display and body. Display type may run from 2.5rem to about 6rem with `clamp()`.
- Tighten display tracking slightly (-0.01 to -0.03em) and never below -0.04em. Keep body tracking at 0.
- A serif headline needs room: line height 1.05 to 1.2, and more space above than below.
- Body measure is 45 to 75 characters. Serif body text takes a little more line height than sans.
- Use real typographic characters where they matter: proper quotation marks in display type, `font-variant-numeric: tabular-nums` for dates in a list, `oldstyle-nums` in running serif text if the font has them.
- Break a headline by hand only between phrases, and check that break at every width.

```css
.hero__title {
  max-width: 14ch;
  font-family: var(--font-display);
  font-size: clamp(2.5rem, 1.5rem + 5vw, 5.5rem);
  line-height: 1.05;
  letter-spacing: -0.02em;
  text-wrap: balance;
}
```

## Restraint

- One accent colour. Use it for links and for one focal point per screen. If it is everywhere, it marks nothing.
- Ink and paper do most of the work: one text colour, one muted text colour, one line colour, one background.
- Structure is information. A rule, a number or a label must tell the reader something. Numbered markers belong only on a real sequence.
- Use space and alignment to group before you use boxes. No card unless the content is a separate object.
- Before you finish, remove one thing.

## Motion with purpose

Every animation answers "why does this move?" with one of: it shows where something went, it confirms an action, or it is the one authored moment of the page. "It looks good" is not an answer for something a reader sees on every visit.

- One orchestrated moment per page at most. No fade-in on every section.
- Entering and leaving use ease-out. Moving on screen uses ease-in-out. Never ease-in for interface motion.
- Interface motion stays under 300 ms. A page transition may take up to 400 ms. These two numbers are the project's limits; other skills and agents refer here.
- Animate `transform` and `opacity` only. Name the property; never `transition: all`.
- Never start from `scale(0)`. Start near the final state (`scale(0.96)`, `opacity: 0`).
- Use transitions for anything that can reverse midway, because a transition retargets and a keyframe restarts.

Use the easing and duration tokens in `global.css` (`--ease-out`, `--duration-fast`, `--duration-base`). A strong ease-out curve such as `cubic-bezier(0.23, 1, 0.32, 1)` reads faster than the CSS keyword at the same duration.

```css
.project-card__arrow {
  transition: transform var(--duration-fast) var(--ease-out);
}

.project-card:hover .project-card__arrow,
.project-card:focus-within .project-card__arrow {
  transform: translateX(0.25rem);
}
```

## SVG marks

A logo mark is a few clean shapes that survive at 16 px and in one colour. Build it by hand as inline SVG so that CSS can style and move its parts. The construction rules, the test list and the favicon set are in [reference/svg-mark-craft.md](reference/svg-mark-craft.md).

Short form:

- Describe the construction in words before you write path data ("two circles of radius 12 on a 64 by 32 canvas, 8 apart").
- Integer `viewBox`, coordinates with at most 2 decimals, few anchors, exact angles.
- Use `fill="currentColor"` so the mark follows the text colour in light and dark.
- Give each part that moves its own element and a BEM class.
- No `<text>`, no filters, no embedded raster in the mark.

## Animate SVG cheaply

- Move parts with CSS `transform` on the SVG element. Set `transform-box: fill-box` and `transform-origin: center` so that it rotates or scales around its own centre.
- A blink is `transform: scaleY(0.1)` for about 120 ms, not a path morph.
- A line that draws itself is `stroke-dasharray` and `stroke-dashoffset` with `pathLength="1"`.
- Keep the animated element count small. No SMIL, no script-driven path data.

```css
.mark__lid {
  transform-box: fill-box;
  transform-origin: center;
  transition: transform 120ms var(--ease-out);
}

.mark--blink .mark__lid {
  transform: scaleY(0.1);
}
```

## Pointer-following effects

Use one `pointermove` listener for the whole page, store the position, and do the work once per frame. Pass the result to CSS through custom properties set with `style.setProperty()` (the Content Security Policy allows that; it blocks `style=""` attributes). Set the properties on the element that owns the moving parts, not on `:root`, so that only that element is restyled.

```astro
<svg class="mark" data-mark viewBox="0 0 64 32" role="img" aria-label="Home">
  <circle class="mark__socket" cx="16" cy="16" r="12" />
  <circle class="mark__dot" cx="16" cy="16" r="5" />
</svg>

<style>
  .mark__dot {
    transform: translate(calc(var(--look-x, 0) * 4px), calc(var(--look-y, 0) * 4px));
    transition: transform 120ms var(--ease-out);
  }

  @media (prefers-reduced-motion: reduce) {
    .mark__dot {
      transform: none;
      transition: none;
    }
  }
</style>

<script>
  // Why script: CSS cannot read the pointer position.
  const marks = [...document.querySelectorAll<SVGElement>("[data-mark]")];
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const mouse = matchMedia("(hover: hover) and (pointer: fine)");

  if (marks.length > 0 && !still.matches && mouse.matches) {
    let x = 0;
    let y = 0;
    let queued = false;

    const update = () => {
      queued = false;
      // Read every rectangle first, then write, to avoid forced layout.
      const rects = marks.map((mark) => mark.getBoundingClientRect());
      marks.forEach((mark, i) => {
        const dx = x - (rects[i].left + rects[i].width / 2);
        const dy = y - (rects[i].top + rects[i].height / 2);
        const length = Math.hypot(dx, dy) || 1;
        mark.style.setProperty("--look-x", (dx / length).toFixed(3));
        mark.style.setProperty("--look-y", (dy / length).toFixed(3));
      });
    };

    addEventListener(
      "pointermove",
      (event) => {
        x = event.clientX;
        y = event.clientY;
        if (!queued) {
          queued = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true },
    );
  }
</script>
```

Rules for any such effect:

- The page is complete and correct with the script off. The effect is an extra.
- No listener for touch devices or for reduced motion. Give them a designed still state, not a broken one.
- No custom cursor. No magnetic buttons. No scroll hijacking.
- A few elements at most. If you need more, cache the rectangles and refresh them on `resize` and `scroll`.
- Clamp the movement so the moving part never leaves its container.

## Quality floor

Build these in without comment: responsive to 320 px, visible keyboard focus, WCAG AA contrast in both schemes, reduced motion respected, no layout shift. Then run the finish gate in the `ui-ux-gestalt` skill and look at a screenshot of your own work before you report.
