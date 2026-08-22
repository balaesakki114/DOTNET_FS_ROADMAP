# .NET Developer Roadmap

An interactive learning platform for building practical .NET engineering skills. The app combines phased roadmaps, focused lessons, external resources, quizzes, practice exercises, certifications, progress tracking, and AI-assisted explanations in one responsive workspace.

## What It Covers

The roadmap is stored as typed data in `src/data` and currently contains eight tracks:

| Track | Phases | Focus |
| --- | ---: | --- |
| C# .NET Core Mastery | 4 | Language fundamentals, CLR, memory, LINQ, async, concurrency, and `Span<T>` |
| OOP & Software Design | 4 | OOP pillars, SOLID, design patterns, and clean architecture |
| Data Structures & Algorithms | 4 | Linear structures, hashing, trees, graphs, sorting, and dynamic programming |
| ASP.NET Core & Web APIs | 4 | Hosting, middleware, APIs, routing, validation, authentication, and microservices |
| EF Core & Database Mastery | 4 | Modeling, migrations, querying, tracking, performance, Dapper, and multitenancy |
| Frontend & Web Engineering | 6 | HTML, accessibility, CSS, JavaScript, React, Angular, security, and performance |
| Azure Cloud Mastery | 5 | Compute, PaaS, serverless, containers, storage, identity, DevOps, and observability |
| System Design & Architecture | 5 | Networking, caching, distributed systems, messaging, resilience, and architecture blueprints |

## Features

- Roadmap navigation with topic search, responsive sidebar, progress percentages, and a C# mind-map view.
- Grid, book-reader, real-world scenario, certification, and quiz views for each learning module.
- Granular completion tracking for resources, practice items, certifications, and completed sub-topics.
- Quiz scores and resumable quiz state, with module progression based on quiz performance.
- Guest progress stored locally in the browser; signed-in progress synchronized to Firestore.
- Google sign-in through Firebase Authentication.
- Gemini-powered technical chat assistant.
- Optional Stripe Checkout flow for unlocking advanced modules.
- Optional public-IP allow-list check for restricted environments.

## Tech Stack

- React 19, TypeScript, Vite, Tailwind CSS, and Motion.
- Express server with Vite middleware in development and static SPA serving in production.
- Firebase Authentication and Cloud Firestore.
- Google Gemini via `@google/genai`.
- Stripe Checkout via `stripe` and `@stripe/stripe-js`.
- Lucide React icons and React Markdown.

## Run Locally

**Prerequisites:** Node.js and npm.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a local environment file. `.env.example` contains the supported variables:

   ```bash
   cp .env.example .env
   ```

   On Windows PowerShell, use `Copy-Item .env.example .env` instead.

3. Fill in the credentials required for the features you intend to use. See [Environment Variables](#environment-variables).

4. Start the combined Express and Vite development server:

   ```bash
   npm run dev
   ```

   Open <http://localhost:3000>.

## Environment Variables

| Variable | Used by | Description |
| --- | --- | --- |
| `GEMINI_API_KEY` | Vite / chat assistant | Gemini API key used by the AI assistant. |
| `STRIPE_SECRET_KEY` | Express | Server-side Stripe secret used to create Checkout Sessions. Required when paid unlocks are used. |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Browser | Stripe publishable key. |
| `VITE_APP_URL` | Express | Base URL used for Stripe success and cancellation redirects. |
| `VITE_ENABLE_IP_RESTRICTION` | Browser | Set to `yes` to enable the optional IP check. Any other value disables it. |
| `VITE_ALLOWED_IP` | Browser | Public IP permitted when IP restriction is enabled. |
| `DISABLE_HMR` | Vite | Set to `true` to disable Vite hot module replacement. |

Firebase client configuration is currently loaded from the committed `firebase-applet-config.json`. Google sign-in must be enabled in the Firebase Console, and the local or deployed hostname must be added to Firebase Authentication authorized domains.

## Available Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Express/Vite development server on port 3000. |
| `npm run build` | Build the Vite frontend and bundle the production Express server to `dist/server.cjs`. |
| `npm start` | Serve the production bundle with Node.js. Run `npm run build` first. |
| `npm run lint` | Run the TypeScript compiler with `--noEmit`. |
| `npm run clean` | Remove `dist` on shells that support `rm -rf`. On Windows, remove the folder with `Remove-Item -Recurse -Force dist`. |

## Architecture

The browser entry point is `src/main.tsx`, with application state and authentication orchestration in `src/App.tsx`. Roadmap content is composed in `src/data/roadmapData.ts` from the individual track and phase files. Heavy UI modules such as the AI assistant, chatbot, quiz, and payment modal are lazy-loaded.

`server.ts` owns the Express host and exposes:

- `POST /api/create-checkout-session` for Stripe Checkout Sessions.
- Vite middleware during development.
- `dist` static files and an SPA fallback in production.

Authenticated progress is stored in `users/{uid}` in Firestore. The rules in `firestore.rules` restrict reads and writes to the owning authenticated user and validate the progress document shape.

## Production Deployment

1. Set production environment variables, especially `VITE_APP_URL`, before building.
2. Build the frontend and server:

   ```bash
   npm run build
   ```

3. Run `npm start` on a Node-compatible host that exposes port 3000, or adapt the host configuration for the platform being used.

Firebase Hosting is configured to serve `dist` as a static SPA. It does not execute the Express `/api/create-checkout-session` route, so paid checkout requires the bundled Express server (or a separately deployed API). If using Firebase Hosting only, deploy the frontend there and point the client at a separately hosted checkout service after adding the required API integration.

## Current Limitations and Security Notes

- `GEMINI_API_KEY` is injected into the Vite client bundle by `vite.config.ts` and is used from the browser. Treat it as exposed; production deployments should move Gemini requests behind a server endpoint and rotate any key that has been exposed.
- The current payment return flow unlocks content from URL parameters after Checkout. It does not verify a Stripe webhook or the Checkout Session server-side. The fallback payment modal is also a simulated unlock flow. Do not treat this as production payment authorization without adding server-side verification.
- IP restriction is a convenience gate implemented in the browser. Timeouts and lookup failures fail open, so it is not a security boundary.
- The Firestore rules protect authenticated user documents, but Firebase Authentication and authorized domains still need to be configured in the Firebase Console.

## Project Layout

```text
src/
  App.tsx                 Application state, navigation, auth, and persistence
  components/             Roadmap, lesson, quiz, AI, auth, and payment UI
  data/                   Topic and phase content for all roadmap tracks
  types/                  Shared roadmap data types
  firebase.ts             Firebase Auth and Firestore initialization
  lib/                    Shared utilities
server.ts                 Express host and Stripe API route
firestore.rules           Firestore access and document validation rules
firebase.json             Firebase Hosting configuration
vite.config.ts            Vite, React, Tailwind, and environment configuration
```
