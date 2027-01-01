# WCAG 2.1 A and AA: what each criterion means on this site

The site has no forms, no login, no audio or video and no timed content at launch. Criteria that only cover those are listed at the end. If such a feature is added, those criteria apply.

## Perceivable

| Criterion | Level | What to check here |
| --- | --- | --- |
| 1.1.1 Non-text Content | A | Every `<img>` has `alt`. Decorative images use `alt=""`. Icon links and the logo have names. Inline SVG is named or hidden. |
| 1.3.1 Info and Relationships | A | Landmarks, headings, lists, `<time>`, table headers. Post metadata is marked up, not only styled. |
| 1.3.2 Meaningful Sequence | A | DOM order matches reading order. No CSS `order` or grid placement that changes meaning. |
| 1.3.3 Sensory Characteristics | A | No instruction relies on shape, colour or position alone ("the link on the right"). |
| 1.3.4 Orientation | AA | Works in portrait and landscape. |
| 1.3.5 Identify Input Purpose | AA | Applies only if a form collects personal data: use `autocomplete`. |
| 1.4.1 Use of Colour | A | Links in text are underlined. Tags, categories and states do not rely on colour alone. |
| 1.4.3 Contrast (Minimum) | AA | 4.5:1 for text, 3:1 for large text. Both colour schemes. Syntax theme included. |
| 1.4.4 Resize Text | AA | Usable at 200% zoom. Sizes in `rem`. |
| 1.4.5 Images of Text | AA | No text baked into images, except the logo. |
| 1.4.10 Reflow | AA | No horizontal scroll at 320 CSS px, except inside code blocks and data tables. |
| 1.4.11 Non-text Contrast | AA | 3:1 for focus rings, meaningful icons and control borders. |
| 1.4.12 Text Spacing | AA | No clipping or overlap when the user raises line, paragraph, letter and word spacing. |
| 1.4.13 Content on Hover or Focus | AA | Any tooltip or preview can be dismissed, hovered and stays until dismissed. |

## Operable

| Criterion | Level | What to check here |
| --- | --- | --- |
| 2.1.1 Keyboard | A | Navigation, theme controls, any disclosure and every link work from the keyboard. |
| 2.1.2 No Keyboard Trap | A | Tab always leaves a component. |
| 2.1.4 Character Key Shortcuts | A | No single-key shortcuts. |
| 2.2.2 Pause, Stop, Hide | A | No motion runs longer than 5 seconds on its own. The logo effect only answers the pointer. |
| 2.3.1 Three Flashes | A | No flashing. Check the page transition. |
| 2.4.1 Bypass Blocks | A | Skip link is first and works. |
| 2.4.2 Page Titled | A | Unique `<title>`, page name first. |
| 2.4.3 Focus Order | A | Follows the visual order. |
| 2.4.4 Link Purpose (In Context) | A | Link text names the destination. |
| 2.4.5 Multiple Ways | AA | A page can be reached by navigation and by at least one more way: blog index, tag and category pages, related posts, sitemap. |
| 2.4.6 Headings and Labels | AA | Headings describe the section under them. |
| 2.4.7 Focus Visible | AA | `:focus-visible` ring on every focusable element. |
| 2.5.1 Pointer Gestures | A | No path or multi-point gestures. |
| 2.5.2 Pointer Cancellation | A | Actions fire on click (up event), not on pointer down. |
| 2.5.3 Label in Name | A | The accessible name contains the visible text. |
| 2.5.4 Motion Actuation | A | Nothing is triggered by device motion. |

## Understandable

| Criterion | Level | What to check here |
| --- | --- | --- |
| 3.1.1 Language of Page | A | `<html lang="en">`. |
| 3.1.2 Language of Parts | AA | A phrase or quotation in another language carries `lang`. A proper name alone does not need it. |
| 3.2.1 On Focus | A | Focus alone changes nothing. |
| 3.2.2 On Input | A | Changing a control does not navigate without warning. |
| 3.2.3 Consistent Navigation | AA | Header and footer links keep their order on every page. |
| 3.2.4 Consistent Identification | AA | The same icon and name for the same destination everywhere. |

## Robust

| Criterion | Level | What to check here |
| --- | --- | --- |
| 4.1.1 Parsing | A | Valid HTML. No duplicate `id`. (Removed in WCAG 2.2, still good practice.) |
| 4.1.2 Name, Role, Value | A | Native elements. Any custom control has role, name and state (`aria-expanded`, `aria-current`). |
| 4.1.3 Status Messages | AA | Applies only if script announces a status: use `role="status"`. |

## Not applicable at launch

1.2.1 to 1.2.5 (audio and video), 1.4.2 (audio control), 2.2.1 (timing adjustable), 3.3.1 to 3.3.4 (forms and errors). Embedding a video or adding a contact form brings them in: captions, a transcript, labels, error text and review before submit.

## Common false passes

- axe cannot judge whether alt text is right, only that it exists.
- axe cannot test contrast for text over an image or a gradient. Check those by hand.
- axe does not test keyboard order, focus visibility during a view transition, or reflow.
- A Lighthouse accessibility score of 100 covers a subset of axe rules. It is not conformance.
