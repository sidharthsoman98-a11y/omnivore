# OMNIVORE

Curiosity without a curriculum. One topic, thirty minutes of your own research, then ten minutes to make it stick.

Live: https://projectomnivore.vercel.app (the original single-file version also runs as a Claude artifact).

## What it does
- **Home**: a full-screen particle brain. 26 subjects map to regions (a metaphor, not neuroscience). Fire a topic and the brain turns to the region and sets it off. Drag to turn it; tap a region to draw from that subject.
- **Dashboard**: what's in progress, recent topics, next moves, subject spread.
- **Session**: a research brief, a 30-minute phased timer and notes. Each topic gets its own animated drawing and keywords, made in the browser from its subject and title (no AI).
- **Reflect**: quiz, explain it simply, answer an objection, link it to earlier topics.
- **Synapses**: a d3 map of your topics and the reasons they connect.
- **Library, Insights, Settings**: history, knowledge map, revisits, backup, appearance.

## Accounts and privacy
End-to-end encrypted. The browser derives keys from the email and passphrase (PBKDF2-SHA-256, 600k rounds, then HKDF) and encrypts everything with AES-256-GCM before upload. The server stores an opaque login id, a hash of an auth key, the vault key wrapped twice (passphrase, recovery code) and ciphertext. It never sees names, emails, notes or AI keys. Sessions are HttpOnly, Secure, SameSite=Strict cookies. Logins, sign-ups and recovery are rate-limited. Anyone can use the app without an account; data then stays in that browser.

## AI
Bring your own key: Gemini (free tier), Claude or ChatGPT, any model the key allows. Requests go from the browser straight to the provider. Used only for briefs on topics without a ready-made one, new topics when the pool runs low, and buttons that say they use AI. Consumer subscriptions can't be used by third-party sites (Anthropic forbids it, Google offers no route, OpenAI limits it to approved and open-source apps), so keys are the honest option.

## Weekly topics
A Sunday scheduled task researches 250 topics and opens a pull request adding `topics/<batchId>/topics.json`, `topics/<batchId>/briefs.json` and an entry in `topics/manifest.json`. Merging it approves the batch; Vercel redeploys.

## Layout
- `index.html`, `privacy.html`, `terms.html`, `manifest.webmanifest`
- `assets/js/app.js` (the app), `brain.js` (three.js), `crypto.js`, `ai.js`, `motifs.js`
- `assets/vendor` (three.js 0.185.1, d3 7.9.0), `assets/fonts` (Syne, Literata; OFL)
- `api/auth.js`, `api/vault.js`, `server/` (Vercel functions, Upstash Redis over REST)
- `vercel.json` (security headers and CSP), `tests/` (not deployed)

## Setup on Vercel
1. Storage: add **Upstash for Redis** from the Vercel Marketplace and connect it to this project. It sets `KV_REST_API_URL` and `KV_REST_API_TOKEN`. Without it the site runs in browser-only mode.
2. Optional: `OMNI_INVITE_CODE` (sign-ups need this code) and `OMNI_MAX_ACCOUNTS` (default 60).
3. Redeploy so the functions pick up the variables.

## Tests
`node tests/crypto.test.js`, `node tests/api.test.js` (account server against an in-memory Redis), `node tests/e2e.cjs` (Playwright: phone and laptop flows, sync across two devices, AI connect with mocked providers).
