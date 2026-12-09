# HANDOFF: Speak English (static site)

## FROZEN RULES (do not change)
1. **English only.** Every word in the app is English: interface, buttons, messages, dialogues, grammar explanations, README. No Bengali or any other language. This lets any developer or AI read and extend everything.
2. Run `node tools/check-english-only.js` before every release. It fails if Bengali text is found.
3. Static site only (no build step), hosted on GitHub Pages from `main`, root folder.

## Design (v0.3)
- Look: animated aurora background (two blurred gradients on `body::before/after`), glass cards, gradient buttons, animated equalizer logo, gradient hero headline, circular score rings.
- Motion: staggered card and chat-bubble entrance (`--i` on each element), page fade on route change, breathing glow on the line being spoken, equalizer bars while the microphone listens, pop on a correct grammar choice, shake on a wrong one, confetti when a score is 70 or more.
- Accessibility: all motion is removed under `prefers-reduced-motion`. Light and dark themes follow the system. All design tokens are CSS variables at the top of `index.html`.
- Still English only (see frozen rules).

## State (v0.3)
- Files: `index.html` (layout, CSS), `app.js` (logic), `dialogues.js` (content), `tools/check-english-only.js`, `.nojekyll`, `README.md`.
- Routes: `#/` list with level and topic filters; `#/d/<id>` Speak tab; `#/d/<id>/g` Grammar tab; `#/meet` session message maker.
- Speak tab: Listen all, Practice as role 1 or 2 (SpeechSynthesis plus SpeechRecognition, word-match percent), speed slider, "Hide my lines" option (blurred, tap to peek). Best score saved per dialogue.
- Grammar tab: blanks in the dialogue with choices. A wrong choice is struck out. A right choice shows why it is right and why the others are not. Score is first-try correct answers, best score saved.
- 12 dialogues (Beginner, Intermediate, Advanced), each with 1 to 3 grammar blanks.
- Storage keys (localStorage): `scores`, `gs`, `hide`, `rate`, `flt`.

## Dialogue format (dialogues.js)
Lines alternate between two roles. A grammar blank is written inside a line as `{correct|wrong|wrong~explanation}`. The first word is the correct one, the app shuffles the choices. In the Speak tab the blank is replaced by the correct word. Do not use `|`, `~`, `{` or `}` inside the explanation text.

## Known limits
- Voice check works in Chrome and Edge. Safari and Firefox: listen and read only.
- Speaking score is a simple word match, not pronunciation scoring.
- No accounts or backend. Sessions are arranged by copying a message.

## Next ideas
- More dialogues (target 50+), more blanks per dialogue, grammar-only drill mode, offline PWA, shadowing mode.
