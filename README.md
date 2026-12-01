# Reflectra

**A mirror with intelligence.** Reflectra is a mobile journaling app that reads what you write and reflects it back — the emotional tone, the patterns you repeat, and a clear next step.

![Expo](https://img.shields.io/badge/Expo-React_Native-000?style=flat-square&logo=expo)
![Firebase](https://img.shields.io/badge/Firestore-database-FFCA28?style=flat-square&logo=firebase&logoColor=black)
![LLaMA 3](https://img.shields.io/badge/LLaMA_3-Together.ai-6E56CF?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)

## Features

- **Journal** — write an entry and get an *AI Insight*: honest emotional read, recurring patterns, and practical next steps, written in a warm human tone.
- **History** — every entry and its insight is saved to Firestore and browsable over time.
- **Cross-platform** — runs on iOS, Android, and web from one Expo codebase.

**Roadmap:** *What If* (explore alternate choices) and *Life Wrapped* (a periodic recap of moods and habits) — screens are scaffolded.

## How it works

```
Journal entry ──► Together.ai (LLaMA-3 8B, therapist-style system prompt) ──► AI Insight
       │                                                                      │
       └──────────────────────────► Firestore `journals` ◄────────────────────┘
                                          │
                                   Journal History
```

## Run it

**Prerequisites:** Node 18+, the Expo Go app (or an iOS/Android simulator), a free [Firebase](https://console.firebase.google.com) project with Firestore enabled, and a [Together.ai](https://api.together.xyz) API key.

```bash
git clone https://github.com/israad1/reflectra-app.git
cd reflectra-app/reflectra
npm install
cp .env.example .env      # fill in your Firebase config + Together.ai key
npx expo start            # scan the QR code with Expo Go, or press i / a / w
```

> **Note:** `EXPO_PUBLIC_*` variables are bundled into the client. That's fine for local use and Firebase web config (secure it with Firestore rules); for a production release, route the LLM call through a small backend so the API key never ships in the app.

## Project structure

```
reflectra/
├── App.js                 # navigation stack
├── firebase.js            # Firestore client (env-configured)
└── screens/
    ├── HomeScreen.js
    ├── JournalScreen.js         # write + analyze
    ├── JournalHistoryScreen.js  # past entries + insights
    ├── WhatIfScreen.js          # roadmap
    └── WrappedScreen.js         # roadmap
```

## License

MIT
