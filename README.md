# OMNIVORE

Curiosity without a curriculum. A personal general-knowledge app: one topic, thirty minutes of independent research, then reflection.

Live as a Claude artifact: https://claude.ai/artifact/Kvzw8KLRc6111YiT2vcxd7

## What it does
- **Discover**: a three.js particle brain maps 26 subjects to regions (analytic, bridge, expressive; a metaphor, not neuroscience). It fires and picks a topic you have never seen. No topic repeats.
- **Session**: a research brief (questions, searches, terms, sources), a 30-minute phased timer and notes.
- **Reflect**: a quiz, explain-it-simply feedback, an objection to answer, and links to earlier topics.
- **Synapses**: a d3 force graph of your topics and the reasons they connect (your links, Claude-found links, brief threads, shared ideas), with a path tracer.
- **Library, Insights, Settings**: history, a knowledge map, revisions, backup export and import, and a dark mode.
- **Weekly deliveries**: a scheduled Claude task researches 250 new topics every Sunday and stages them for approval in the app.

## Files
- `index.html`: the whole app (single file, deployed as the artifact).
- `brain.module.js`, `syn.js`: readable copies of the brain module and the Synapses code inlined in `index.html`.
- `tests/`: Playwright tests with a mock of the artifact database and Claude APIs.

## Runtime
Uses the claude.ai artifact runtime (`window.claude.use`): `db` (private per-user storage), `user`, `sample` (Claude calls), `downloads`. Outside claude.ai it falls back to localStorage with offline briefs.

Libraries: three.js 0.185.1, GSAP 3.14.2, d3 7.9.0 (from CDNs).
