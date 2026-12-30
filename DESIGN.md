# DESIGN.md: TASEER

The design system for this site. Read this before changing the look, so every page stays consistent.

## Concept
- Business: TASEER, Karachi (Fashion).
- Job of the site: order through WhatsApp.
- Signature moment: A single thread draws itself across the hero, and the collection rail scrolls sideways as the page scrolls.
- Motion verb: glide like silk.

## Tokens (styles.css :root)
| Role | Value |
|---|---|
| ground (page) | #14110f |
| ink (text) | #f3e9dc |
| accent (one signal colour) | #c9a227 |
| soft (quiet panels) | #2a231d |
| text on accent | #111111 |

Type: display "Bodoni Moda", body "Jost" (Google Fonts). Body at least 16px. Headings use one weight and one colour.
Shape: radius 0px for blocks; buttons follow --radius-btn.

## Rules (from Impeccable, Hallmark, Awwwards, Taste)
- One idea per screen; the hero headline stays at 7 words or fewer.
- One primary button style (.btn). Secondary actions are text links (.link).
- Accent is a signal, not a background: buttons, small marks, the signature.
- No eyebrow labels in tracked capitals, no emoji icons, no purple-blue gradients, no card inside a card.
- Never invent reviews, ratings, client logos or numbers. Add real ones only.
- Motion: transform and opacity only, never `transition: all`. Everything respects prefers-reduced-motion.
- Phones are designed, not squeezed: check 390px wide after every change.

## Skills used here
- Animate: thread canvas
- Oil Motion: vertical scroll scrubs a horizontal rail
- React Bits idea: spotlight cards
- Impeccable and Hallmark: type scale, contrast, spacing rhythm, anti-generic rules above.
- Jury: screenshots reviewed at 1366, 820 and 390px before release.
- Awesome DESIGN.md: this file.

## Files
- index.html: the home page. shop.html: the order page.
- styles.css: tokens at the top, then shared parts, then this layout family (fashion).
- app.js: BUSINESS (name, city, WhatsApp number) and ITEMS (prices) at the top; then forms, cart and the signature animation.

## Photos
Free CC0 photos from StockSnap, hosted by CodeAIBC. Replace them with real photos of the business when you have them.