# HANDOFF: Speak English (static site)

## State (v0.1)
- Static site, no build: `index.html` (layout + CSS), `app.js` (logic), `dialogues.js` (content), `.nojekyll`.
- Hash routes: `#/` list with level/topic filters, `#/d/<id>` dialogue, `#/meet` session message maker.
- Dialogue page: Listen all (SpeechSynthesis), Practice as role 1 or 2 (partner lines spoken, user lines checked with SpeechRecognition, word match percent), speed slider.
- Best score per dialogue and filters saved in localStorage.
- Meet page: builds a message (topic, level, date, time, link) to copy or send by WhatsApp. No backend, no accounts.
- Deploy: GitHub Pages from `main`, folder root (see README.md).

## Known limits
- Voice check works in Chrome and Edge. Safari and Firefox: listen and read only.
- Score is a simple word match, not pronunciation scoring.

## Next ideas
- More dialogues (target 50+), hide-my-lines mode, offline PWA, shadowing mode, student progress sharing.
