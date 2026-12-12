# jaafar.dev design

## Idea
The work is the picture. The page shows the software running, not illustrations of it. Each licensed product gets a full-width section in its own colours, so a visitor moves through two distinct product worlds between quiet sections about Jaafar.

## Tokens
- Page: white `#ffffff` and ink `#0c1a33` by day; `#0a1222` and `#e9eef7` at night. Muted text `#56657c` / `#9aa8bf`. Accent cobalt `#2152e0` / `#7d9dff`, kept from the earlier brand and the favicon.
- AURION POS: `#1d4fc7`, the blue of the app's own selling screen, with white text.
- Kinora: night teal `#061a1f`, teal `#35d0c8`, and the app's pain scale (yellow `#f2c94c`, orange `#f0913e`, red `#e04a3a`). Kinora's section looks the same in both themes.
- Type: Instrument Sans throughout. Headlines use its narrower width (`font-stretch` 80–85%) with tight tracking; body text is 16–17px at normal width.

## Layout
1. Hero: name with a small portrait, the headline, intro and actions on the left. On the right, the AURION POS selling screen in a window frame and Kinora's body map in a phone frame.
2. Four key figures from the CV, set large with a rule above each.
3. Work: AURION POS, then Kinora. Each has a title, one-paragraph summary, four facts, a screen gallery (thumbnails switch the large screen, which opens full size), and a "what it does" block.
4. Kinora's section holds the page's one interactive moment: the real anatomy relief, tinted teal, with tappable areas that step through pain scores and fill a treated-areas list, as the app does.
5. Client work as a ruled list rather than a grid of cards; each row opens a details dialog.
6. About on a soft band: photo and story, then experience and tools.
7. Contact on a deep band with the email action, copy-to-clipboard, phone and profiles.

On phones the navigation becomes a dock at the bottom of the screen, galleries scroll their thumbnails sideways, and every grid collapses to one column.

## Principles
- Real screens only, with a note on how each set was captured.
- No eyebrow labels, numbered markers or decorative gradients; structure comes from rules and type size.
- Motion is limited to the hero's entrance, the intro, and responses to taps. Reduced motion turns all of it off.
- 44px touch targets, visible focus, keyboard-operable dialogs, no sideways scrolling at 320px.

## Research
Direction checked against Anthropic's `frontend-design` skill (github.com/anthropics/skills, `skills/frontend-design/SKILL.md`): subject-led palette and type, one bold element, and avoiding the templated card kit and eyebrow labels.
