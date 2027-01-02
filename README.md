# Narendra Vanapalli, portfolio

My portfolio, with an AI version of me that visitors can talk to by text, voice or video.

Live at [narendravanapalli.vercel.app](https://narendravanapalli.vercel.app).

- **A sky that follows the time of day.** One WebGL landscape with four times of day, and the whole site takes its colours from it.
- **An AI that answers as me.** Text and voice run on an ElevenLabs agent, in my own cloned voice. Video adds a face from Anam to the same agent.
- **Checked answers.** A golden dataset of questions tests what the AI says, and what it must never say.

Built with React, Vite and CSS Modules.

## Run it

You need Node 24.

```bash
npm install
cp .env.example .env.local
npm run dev
```

It opens at `http://127.0.0.1:3000`. Text and voice work without any keys. Video needs the server keys in `.env.local`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the site on this computer |
| `npm run build` | Builds it into `dist` |
| `npm run lint` | Checks the code |
| `npm run evals` | Asks the live AI a short set of questions. **Uses ElevenLabs credits** |
| `npm run evals -- --all` | Asks it every question. **Uses more credits** |

## Where things are

```
src/
  App.jsx       the page, in order
  assistant/    the AI
    views/      the three screens: chat, voice call and video call
    parts/      the pieces those screens share
    words/      turns what was said into the text on the screen
    limits/     how long a visitor can talk each day
  scene/        the sky and the time of day
    drawing/    the landscape, birds and grain
    controls/   the sun or moon button and the time switch
  sections/     one folder for each part of the page
    Work/demos/ the small example inside each project
    Work/pictures/ the screen shown beside its name
  components/   used by more than one part: the header and the ask button
  data/         the words: projects, career, skills, awards and links
  lib/          small helpers
  styles/       colours, page width and the few styles that sections share
api/            the server function that starts a video call
evals/          the questions for the AI, and the code that checks its answers
resume/         the source of the resume PDF
```

A component sits next to its own styles and helpers. Something moves to `components`, `lib` or `styles` once more than one part needs it.

## Change something

- **Text on the page:** `src/data`. The text in About is in `src/sections/About`.
- **A project with an example:** add it to `src/data/projects.js`, then its example to `src/sections/Work/demos` and its picture to `src/sections/Work/pictures`, listed in `demos.js` and `pictures.js` under the same id. Without an example it goes under "Earlier projects".
- **What the AI knows:** that lives in ElevenLabs, not in this repository.

## Keys

`ANAM_API_KEY` and `ELEVENLABS_API_KEY` stay on the server, in `.env.local` here and in the project settings on Vercel. Never give them a `VITE_` name, because that puts them in the browser. The other rules for the video avatar are in [AGENTS.md](AGENTS.md).

Pushing to `main` publishes the site.
