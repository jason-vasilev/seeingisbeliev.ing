---
name: ui-ux-gestalt
description: Design review method based on the Gestalt principles, visual hierarchy, spacing and type scales, and interaction states. Use when you lay out a page or component, review a rendered page, or decide whether a design is finished.
---

# UI and UX review with Gestalt principles

People see groups and order before they read a word. This skill turns that into checks you can run on a rendered page. Judge the rendered result at 320 px, 768 px and 1280 px, in light and dark. Do not judge source code alone.

## Method

1. **Name the job.** Write one sentence: who is on this page and what they want from it. Example: "A recruiter wants to know in ten seconds what this person builds."
2. **Squint.** Blur the screenshot or step back. Name the first, second and third thing you see. If that order is not the order of importance, the hierarchy is wrong.
3. **Run the eight principle checks** below.
4. **Check the scales**: spacing, type, line length.
5. **Check the states.**
6. **Run the finish gate.**
7. **Report at most five findings**, ordered by harm to the reader. For each: what you saw, the principle it breaks, the smallest fix. Taste is not a finding.

## The eight principles

### 1. Proximity

Things that are close read as one group.

Web example: a post title, its date and its summary sit 0.25 to 0.5 rem apart; the next post starts 2 rem lower.

Check this: is the space inside every group clearly smaller than the space between groups? A heading must sit closer to the text below it than to the text above it.

### 2. Similarity

Things that look alike read as the same kind of thing.

Web example: every link to a post uses one style; every tag uses another. A tag that looks like a button will be taken for a button.

Check this: do two elements with the same job look the same on every page? Do two elements with different jobs look different?

### 3. Continuity

The eye follows a line or an edge.

Web example: the logo, the page title, the body text and the footer share one left edge. A list of projects keeps titles on one vertical line even when descriptions differ in length.

Check this: draw the vertical edges of the page. Are there more than three or four? Does anything sit a few pixels off an edge for no reason?

### 4. Closure

The mind completes a shape from partial cues.

Web example: a row of cards cut off at the right edge tells the reader there is more to scroll. A logo mark can leave a gap and still read as a whole.

Check this: where a shape or a row is left open, is that on purpose, and does it suggest the right thing? Can you remove a border or box and still see the group?

### 5. Figure and ground

One thing is the subject; the rest is background.

Web example: body text on a calm page colour, with one accent colour for links. A sticky header has a solid background so that text does not run under it.

Check this: is it always clear what is content and what is surface? Does anything decorative compete with the text for attention?

### 6. Common region

Things inside one boundary read as a group, even more strongly than proximity.

Web example: a "Key takeaways" block at the top of a post has a tinted background, so the reader takes the list inside as one unit, apart from the article.

Check this: does each border or background enclose exactly one group? Use a region only where proximity alone does not do the job. Boxes inside boxes are a fault.

### 7. Common fate

Things that move or change together read as related.

Web example: on hover, a card's title and its arrow change together, which shows that the whole card is one link. In a page transition, the title moves as one piece from the list to the article.

Check this: do the parts that react together belong together? Does anything move that is not related to what the reader did?

### 8. Focal point

The element that differs from its surroundings gets the first look.

Web example: one large serif headline on a quiet page. One accent-coloured action in a screen of ink-coloured text.

Check this: is there exactly one focal point per screen, and is it the most important thing? If three things are emphasised, none is.

## Hierarchy

- Rank by importance to the reader, then express rank with size, weight, space and position, in that order. Colour comes last.
- One `h1`. One primary action per screen at most. Metadata (dates, tags, reading time) is quieter than content.
- Order of a page: where am I, what is this, the content, what next.
- Change at least two properties between adjacent levels. Size alone at a 1.1 ratio does not read as a new level.

## Spacing scale

Every gap, margin and padding uses a `--space-*` token from `global.css`. Read the file for the current steps. A scale of this shape works: small steps on a 4 px base, then larger jumps.

```css
:root {
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-5: 1.5rem;
  --space-6: 2rem;
  --space-7: 3rem;
}
```

- Inside a group use the smallest steps. Between groups jump at least two steps. Between sections use the largest steps.
- Use `gap` on the parent for sibling rhythm.
- A value that is not on the scale needs a reason. Equal space everywhere means no grouping.

## Type scale and line length

- Body text is at least 1rem. Sizes come from the `--text-*` tokens in `src/styles/global.css`; read that file for the token names that exist.
- A type scale has few steps with clear jumps between them. A size that is not a token needs a reason.
- Body line length is 45 to 75 characters. Set it with the prose width token in `global.css`, or a `max-width` in `ch`.
- Line height falls as size rises: about 1.6 for body, 1.2 for headings, 1.05 for display.
- Use `text-wrap: balance` on headings and `text-wrap: pretty` on paragraphs.
- Two families at most. A third needs a job that only it can do; monospace is for code.
- Test with real content: a 90-character title, a one-word title, a post with no image.

## States

Every interactive element has each state that can occur. A missing state is a defect.

| State | Rule |
| --- | --- |
| Default | Looks like what it is. A link looks like a link. |
| Hover | A clear change, under 200 ms (the general limits for motion are in `frontend-design`). Never the only signal. |
| Focus | The `:focus-visible` ring. Never weaker than hover. |
| Active | Immediate feedback on press. |
| Visited | Text links in articles show visited; navigation does not. |
| Current | The current page in navigation is marked, and not by colour alone. |
| Empty | A list with no items says so and says what to do next ("No posts in this category yet. See all posts."). |
| Long and short content | Titles of 1 and 15 words, 0 and 12 tags. Nothing clips or overlaps. |
| Missing image | The layout holds without a cover image. |
| Error | The 404 page says what happened and links onward. |

## Finish gate

Do not call a design done until every line is true.

- The squint test gives the right first, second and third thing.
- Each screen has one focal point.
- No horizontal scroll at 320 px. Nothing clipped, overlapped or orphaned.
- Every spacing and type value is on the scale.
- Every state in the table exists.
- Light and dark both pass contrast.
- Nothing on the page is there only because a template had it. Check for these generic defaults and remove each one that the content did not earn:
  - a grid of identical cards with icon, heading and text
  - a small all-caps label above every heading
  - numbered markers (01, 02, 03) on things that are not a sequence
  - the same fade-in on every section
  - gradient text, glass blur, or a soft shadow under everything
  - one word of the headline in italics or the accent colour
  - icons that decorate and do not inform
  - filler copy that could sit on any site
- You looked at the rendered page after your last change.
