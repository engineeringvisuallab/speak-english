# Speak English

Browser-based English speaking practice. Works on phone, tablet, laptop and PC. No server, no build step.

## Publish on GitHub (free account)
1. Create a new public repository, for example `speak-english`.
2. Upload all files in this zip to the repository root (keep `index.html` at the top).
3. Go to Settings > Pages. Under "Build and deployment", choose Source: "Deploy from a branch", Branch: `main`, folder: `/ (root)`. Save.
4. After about one minute your site is live at `https://YOUR-USERNAME.github.io/speak-english/`.

No GitHub Action is needed. Use Chrome or Edge for the microphone check (Android, Windows, Mac). Listening works in all browsers.

## Rules
The app is English only. Run `node tools/check-english-only.js` before publishing.

## Add more dialogues
Open `dialogues.js`, copy one block, change `id`, `title`, `cat`, `level`, `roles` and `lines` (lines alternate between the two roles). To add a grammar blank, write `{correct|wrong|wrong~why}` inside a line. The first word is the correct one.
