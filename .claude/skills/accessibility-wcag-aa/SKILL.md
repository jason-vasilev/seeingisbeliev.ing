---
name: accessibility-wcag-aa
description: WCAG 2.1 AA rules and checks for this site. Use when you write or review markup, navigation, links, images, colour, focus styles, motion or any interactive element, and before you say a page is accessible.
---

# Accessibility: WCAG 2.1 AA

Every page must meet WCAG 2.1 level AA in light and dark mode. Native HTML comes first. An automated scan with zero findings is the floor, not proof: tools find well under half of real problems. You must also do the keyboard and accessibility-tree checks below.

The full criterion-by-criterion map is in [reference/wcag-21-aa-map.md](reference/wcag-21-aa-map.md).

## Page structure

- `<html lang="en">`. Mark a passage in another language with `lang` on its element.
- One `<header>`, one `<main id="main">`, one `<footer>` per page. They are in `BaseLayout.astro`.
- Each `<nav>` has a name: `aria-label="Main"`, `aria-label="Breadcrumb"`, `aria-label="Footer"`. Do not put the word "navigation" in the label.
- One `<h1>` per page. Heading levels do not skip. Choose the level by structure, never by size.
- A post body starts at `<h2>`, because the layout renders the title as the `<h1>`.
- The `<title>` is unique and puts the page name first.
- The current page link carries `aria-current="page"`.

## Skip link

The first focusable element on every page is "Skip to content". It must become visible when focused and must move focus into `<main>`.

```html
<a class="page__skip-link" href="#main">Skip to content</a>
...
<main class="page__main" id="main" tabindex="-1">
```

```css
.page__skip-link {
  position: absolute;
  inset-inline-start: 0.5rem;
  inset-block-start: 0.5rem;
  transform: translateY(-200%);
}

.page__skip-link:focus-visible {
  transform: none;
}
```

Do not hide it with `display: none` or `visibility: hidden`. Those remove it from the tab order.

## Keyboard and focus

- Everything a mouse can do, the keyboard can do. Tab order follows the visual order.
- Never use a positive `tabindex`. Never put a click handler on a `div` or `span`; use `<a href>` for navigation and `<button type="button">` for actions.
- Never remove an outline without a replacement. The site rule is:

```css
:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 3px;
}
```

- The focus ring needs 3:1 contrast against the background behind it, in both colour schemes.
- A sticky header must not cover the focused element. `html` has `scroll-padding-top`, built from `--header-height`; change the two together. `tests/e2e/layout.spec.ts` walks backwards through the links and fails if the header covers one.
- A long word must not widen the page: headings use `overflow-wrap: anywhere`, and a grid column that holds a title is `minmax(0, 1fr)`. `tests/e2e/layout.spec.ts` loads every page at 320 pixels and fails on sideways scroll.
- No keyboard trap. Content that appears on hover also appears on focus, stays while the pointer is over it, and closes with Escape.

## Colour and contrast

| Thing | Minimum ratio |
| --- | --- |
| Body text, links, captions, placeholder text | 4.5:1 |
| Large text: 24 px regular, or 18.66 px bold, and above | 3:1 |
| Focus rings, icons that carry meaning, form borders | 3:1 |

- Check each token pair in `global.css` in light and in dark. Muted text on the page colour and the accent on the page colour are the pairs most likely to fail.
- Check text over an image or a tint at its worst point.
- A link inside a paragraph keeps its underline. Colour alone does not mark a link, a state or an error.
- A link the reader has followed shows it: text and underline turn `--color-visited` (plum, 4.5:1 on paper and 3:1 against the ink). Browsers let `:visited` change colours only, so a list row adds a shape as well: a small pair of eyes that has the paper's colour until the row is visited (`EntryList.astro`). Links inside a `<nav>` are exempt. Do not remove the visited state from a new kind of content link. `tests/e2e/visited.spec.ts` checks it by pixels, because a browser never tells a script what was visited.
- Code blocks need 4.5:1 for every token colour of the syntax theme.

## Target size

WCAG 2.1 AA has no target size rule; 44 px is AAA there, and 24 px is AA in WCAG 2.2. This site uses the stricter practice anyway:

- Every target is at least 24 by 24 CSS px, with no overlap between neighbours.
- Navigation links and icon links in the header and footer are at least 44 by 44. Use padding to grow the hit area, not a larger icon.
- Links inside a sentence are exempt.

## Motion

Any motion that starts on its own and any pointer-following effect must stop under `prefers-reduced-motion: reduce`. That covers view transitions, the logo animation and hover choreography.

```css
@media (prefers-reduced-motion: reduce) {
  @view-transition {
    navigation: none;
  }

  .mark__part {
    transition: none;
    transform: none;
  }
}
```

`global.css` is the place for the rules that stop page transitions and cut animation time under reduced motion. Check that they are there before you rely on them; a new animated component adds its own still state.

In script, test `matchMedia("(prefers-reduced-motion: reduce)").matches` before you attach a listener. Nothing flashes more than three times a second. Nothing moves for more than five seconds without a way to stop it.

## Images and icons

| Image | `alt` |
| --- | --- |
| Carries information (photo, screenshot, diagram) | What it shows and why it is there. One or two sentences. No "image of". |
| Screenshot with text | Include the text that matters. |
| Chart or diagram | The conclusion in `alt`; the data in the text or a table nearby. |
| Decoration, or repeats the text beside it | `alt=""` |
| Image that is the only content of a link | The destination, not the picture. |

An icon link needs an accessible name. Hide the SVG and give text.

```html
<a class="site-footer__link" href="https://github.com/example" rel="me noopener noreferrer">
  <svg class="site-footer__icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24">...</svg>
  <span class="u-visually-hidden">GitHub</span>
</a>
```

The logo link names the destination: "Home" or the site name, not "logo". An inline SVG that carries meaning uses `role="img"` and `aria-label`. A decorative one uses `aria-hidden="true"`.

## Links

- The link text says where the link goes. No "click here", "read more" or bare URL. If a card repeats "Read more", make the title the link.
- Do not open links in a new tab. If one must, say so in the text.
- Two links with the same text go to the same place.

## ARIA

Use ARIA only when HTML has no element for the job.

1. If a native element does it, use the native element.
2. Do not change native meaning: no `role="button"` on a link.
3. Every element with a role works from the keyboard.
4. Never put `aria-hidden="true"` on something focusable, or on its parent.
5. Every interactive element has an accessible name.

Redundant ARIA is a defect: no `role="navigation"` on `<nav>`, no `aria-label` that repeats the visible text. Dates use `<time datetime="2026-12-30">`. Tables of data use `<th scope>` and a `<caption>`.

## Text and layout

- Sizes in `rem`. The page works at 200% zoom and reflows at 320 CSS px wide with no horizontal scroll. Code blocks and wide tables scroll inside their own box, and that box is focusable (`tabindex="0"`) and named.
- The layout survives user text spacing: line height 1.5, paragraph spacing 2 times the font size, letter spacing 0.12 em, word spacing 0.16 em. No fixed heights on text containers.
- Do not lock orientation. Do not disable zoom in the viewport meta tag.

## Checks

**Automated.** Run axe on every page type in both colour schemes. The `testing-playwright` skill has the test. `tests/e2e/site.spec.ts` runs it on every built page with the tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` and `best-practice`. Zero violations is required.

**Keyboard, by hand, on each page type.**

1. Press Tab once. The skip link shows. Press Enter. Focus is in `<main>`.
2. Tab through the page. Every stop is visible and in a sensible order.
3. Activate each control with Enter or Space.
4. Navigate to another page. Focus starts at the top; nothing is lost in the transition.

**Accessibility tree, on one page of each type.** An agent has no screen reader. Read what one would announce from the accessibility tree in Playwright (`page.getByRole(...)`, `locator.ariaSnapshot()`), and say in your report that the check was made on the tree. The pass with VoiceOver and Safari is the owner's task and is already in `TODO.md`; a person does the same four checks there.

1. List landmarks: header, main, footer and each named nav are there.
2. List headings: one h1, no skipped level, and the list reads like an outline.
3. List links: every name makes sense out of context.
4. Read one image and one icon link. The names are right.

**Other.** Zoom to 200%. Narrow to 320 px. Turn on reduced motion. Switch to dark mode.

Report each finding with the page, the element, the criterion number, what you saw and the fix. Do not report screen reader behaviour you did not observe; say that the check was made on the accessibility tree.
