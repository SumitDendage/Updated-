# AuraJournal

An AI-powered journaling app for daily logs, dreams, self-improvement notes and ideas. Each entry is analysed for emotion and sentiment, and an assistant called **Aura** helps you reflect, spot patterns and grow.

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
      ├── Gemini API ─────────── entry analysis, daily prompts
      └── OpenAI API ─────────── Aura chat, Idea Lab
Express (server.ts) serves the Vite dev server in development and dist/ in production.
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
│       ├── gemini.ts        # entry analysis and reflective prompts
│       └── utils.ts
├── server.ts                # Express + Vite middleware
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
cp .env.example .env.local   # add GEMINI_API_KEY and VITE_OPENAI_API_KEY
```

Put your Firebase web config in `firebase-applet-config.json` and deploy the rules (`firebase deploy --only firestore:rules`). Then:

```bash
npm run dev      # http://localhost:3000
npm run lint     # type-check
npm run build    # production build in dist/
```

## Security note

The Gemini and OpenAI keys are read in the browser, which is fine for a personal deployment but exposes them to anyone using the site. For a public deployment, move the AI calls behind an endpoint in `server.ts` and keep the keys on the server.

## Author

**Sumit Dendage** · [GitHub](https://github.com/SumitDendage) · [LinkedIn](https://www.linkedin.com/in/sumit-dendage-636a50201) · [Medium](https://dendagesumitbalkrishna123.medium.com)
