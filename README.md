# AuraJournal

An AI-powered journaling app for daily logs, dreams, self-improvement notes and ideas. Each entry is analysed for emotion and sentiment, and an assistant called **Aura** helps you reflect, spot patterns and grow.

<!-- live:start -->
[![Live demo](https://img.shields.io/badge/Live%20demo-sumitdendage--projects.netlify.app%2Faurajournal-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)](https://sumitdendage-projects.netlify.app/aurajournal/)
[![CI](https://github.com/SumitDendage/Updated-/actions/workflows/ci.yml/badge.svg)](https://github.com/SumitDendage/Updated-/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**Live demo: [sumitdendage-projects.netlify.app/aurajournal](https://sumitdendage-projects.netlify.app/aurajournal/)**

[![Screenshot of the live site](docs/screenshot.jpg)](https://sumitdendage-projects.netlify.app/aurajournal/)
<!-- live:end -->

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Auth%20%7C%20Firestore%20%7C%20Storage-FFCA28?logo=firebase&logoColor=black)
![Gemini](https://img.shields.io/badge/Google-Gemini-8E75B2?logo=googlegemini&logoColor=white)

## Features

| Area | What it does |
|---|---|
| **Journal** | Write entries in four categories (daily, dream, improvement, idea), attach a photo, and get an AI analysis: primary emotion, sentiment score, a reflective tip and tags (Gemini) |
| **Aura chat** | A conversational assistant for reflection and guidance |
| **Analytics** | Mood and sentiment trends over time with Recharts |
| **Growth** | Streaks and progress across your entries |
| **Idea Lab** | Capture ideas, track their status and expand them with AI |
| **Memories** | Browse and revisit past entries and photos |
| **Help desk** | Submit questions or feedback, stored per user |
| **Productivity** | Command palette and keyboard shortcuts (`Ctrl/⌘ + J, A, G, I, M`) |

## Architecture

```text
React 19 + TypeScript (Vite, Tailwind CSS 4, motion)
      │
      ├── Firebase Auth ──────── email/password accounts
      ├── Cloud Firestore ────── /users/{uid}/entries, ideas, help queries
      ├── Firebase Storage ───── entry photos
      └── POST /api/ai ───────── serverless function (keys stay on the server)
                                   ├── Gemini API: entry analysis, daily prompts
                                   └── OpenAI API: Aura chat, Idea Lab
Production: static dist/ + Netlify Function (netlify/functions/ai.mjs).
Development: Express (server.ts) serves Vite and the same /api/ai handler (api/ai.mjs).
```

Data access is locked down in [`firestore.rules`](firestore.rules): users can only read and write their own documents, timestamps must come from the server, and shadow fields are rejected. The threat model ("dirty dozen" payloads) is documented in [`security_spec.md`](security_spec.md).

## Project structure

```text
├── src/
│   ├── App.tsx              # layout, routing between sections, shortcuts
│   ├── main.tsx
│   ├── types.ts
│   ├── components/          # Analytics, Auth, Chat, CommandPalette, EntryEditor,
│   │                        # GrowthSection, Header, HelpDesk, IdeaLab, Memories,
│   │                        # Settings, Sidebar
│   └── lib/
│       ├── firebase.ts      # Firebase app, auth, Firestore, storage
│       ├── storage.ts       # AuthService and StorageService (Firestore queries)
│       ├── ai.ts            # client for POST /api/ai
│       ├── gemini.ts        # entry analysis and reflective prompts
│       └── utils.ts
├── api/ai.mjs               # server-side AI handler (Gemini + OpenAI)
├── netlify/functions/ai.mjs # the same handler as a Netlify Function
├── netlify.toml             # build, function and SPA routing config
├── server.ts                # Express + Vite middleware for local development
├── firestore.rules          # security rules
├── firebase-blueprint.json  # data model
└── firebase-applet-config.json
```

## Getting started

Prerequisites: Node.js 20+ and a Firebase project with Email/Password auth, Firestore and Storage enabled.

```bash
git clone https://github.com/SumitDendage/Updated-.git aura-journal
cd aura-journal
npm install
cp .env.example .env         # add GEMINI_API_KEY and OPENAI_API_KEY
```

Put your Firebase web config in `firebase-applet-config.json` and deploy the rules (`firebase deploy --only firestore:rules`). Then:

```bash
npm run dev      # http://localhost:3000
npm run lint     # type-check
npm run build    # production build in dist/
```

## Deployment

The app is deployed on **Netlify** from [`netlify.toml`](netlify.toml): `npm run build` publishes `dist/`, and `netlify/functions/ai.mjs` serves `/api/ai`. To turn on the AI features, add `GEMINI_API_KEY` and `OPENAI_API_KEY` under **Site configuration → Environment variables** in Netlify (on Netlify's credit-based plans the AI Gateway can supply them instead: the handler honours the injected `GOOGLE_GEMINI_BASE_URL` and `OPENAI_BASE_URL`). Without them, journaling, analytics and the rest of the app work and the AI panels show a "not configured" message.

The public demo runs with the AI panels switched off, so visitors cannot spend the hosting account's AI credits.

GitHub Actions ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) type-checks and builds every push and pull request.

## Security

- API keys are only read on the server (`api/ai.mjs`), never bundled into the browser code.
- The AI endpoint validates the task, trims input sizes and caps chat history.
- Firestore rules restrict every document to its owner (see [`security_spec.md`](security_spec.md)).

## Author

**Sumit Dendage** · [GitHub](https://github.com/SumitDendage) · [LinkedIn](https://www.linkedin.com/in/sumit-dendage-636a50201) · [Medium](https://dendagesumitbalkrishna123.medium.com)
