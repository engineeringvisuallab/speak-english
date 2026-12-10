# HANDOFF: Speak English (static site)

## FROZEN RULES (do not change)
1. **English only.** Every word in the app is English: interface, buttons, messages, dialogues, grammar explanations, README. No Bengali or any other language. This lets any developer or AI read and extend everything.
2. Run `node tools/check-english-only.js` before every release. It fails if Bengali text is found.
3. Static site only (no build step), hosted on GitHub Pages from `main`, root folder.

## Design (v0.3)
- Look: animated aurora background (two blurred gradients on `body::before/after`), glass cards, gradient buttons, animated equalizer logo, gradient hero headline, circular score rings.
- Motion: staggered card and chat-bubble entrance (`--i` on each element), page fade on route change, breathing glow on the line being spoken, equalizer bars while the microphone listens, pop on a correct grammar choice, shake on a wrong one, confetti when a score is 70 or more.
- Accessibility: all motion is removed under `prefers-reduced-motion`. All design tokens are CSS variables at the top of `index.html`.
- Still English only (see frozen rules).

## Update v0.4: premium homepage and drill
- Homepage (`list()` in app.js): split hero with a rotating headline word and an animated live-chat mockup (`startMock`), animated stat counters (`countUp`), topic marquee, three feature cards with cursor spotlight (`.sp`) and scroll reveal (`.rv`, `reveal`), then the filtered dialogue list.
- Theme is now dark only (premium look). Tokens are CSS variables in `:root` of `index.html`.
- New route `#/drill`: 10 random grammar questions built from every blank in `dialogues.js`, with explanations, progress bar, best score in localStorage key `drill`. New blanks added to dialogues appear in the drill automatically.
- Home page uses a wider layout (`body.home`), other pages stay narrow.

## Update v0.5: civil engineering content
- Owner is a civil engineer (water supply). Added 8 professional dialogues: Site visit (pump station, pipeline leak, safety briefing, progress meeting), Client meeting (kick-off, project delay), Presentation (opening, data and results). Total 20 dialogues, about 55 grammar blanks (all feed the drill).
- New categories have icons in the `ICON` map in `app.js`. Add an icon there whenever a new category is created.
- Content ideas still wanted: tender and contract talk, water quality testing, pressure test report, site inspection report, negotiating with contractors, phone calls, emails.

## Update v0.6: Engineering English course (step by step)
- Goal: teach the full grammar a civil engineer (water supply) needs for site visits, client meetings and presentations, in the right learning order.
- Data: `course.js` (`COURSE`, 14 steps). Steps with a `learn` array are built (u1 Present simple, u2 Present continuous, u3 Past simple, u4 Present perfect, u5 Future forms, u6 Modal verbs). The others show as "Soon". To build a step, add `learn`, `ex` and `dialogues` to it (format is explained at the top of `course.js`).
- Each step teaches in 3 parts: Learn (rule, form table, spelling, common mistakes, tap a sentence to hear it), Practise (`ex` questions through `drill(src,unit)`, best score saved in localStorage key `course`), Speak (links to role-play dialogues).
- Route: `#/course` (all steps), `#/course/<id>` (one step). Nav has a Course link. Home hero and feature card point to the course.
- Roadmap order (next to build): u7 Passive voice, u8 Conditionals, u9 Comparing and numbers, u10 Articles and uncountable nouns, u11 Prepositions on site, u12 Polite requests and questions, u13 Linking words, u14 Relative clauses. Build 2 to 3 steps per release.
- `drill(src,unit)`: with no arguments it is the mixed drill from all dialogue blanks. With `src` (array of `{t,l}`) and `unit` it runs a course practice.

## State (v0.7: steps u1 to u6 built, u7 to u14 still to do)
- Files: `index.html` (layout, CSS), `app.js` (logic), `dialogues.js` (content), `tools/check-english-only.js`, `.nojekyll`, `README.md`.
- Routes: `#/` list with level and topic filters; `#/d/<id>` Speak tab; `#/d/<id>/g` Grammar tab; `#/drill` grammar drill; `#/meet` session message maker.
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
- More dialogues (target 50+), more blanks per dialogue, offline PWA, shadowing mode, light theme toggle.
