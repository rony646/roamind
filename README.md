# Roamind

**A personal AI chat with freedom of choice.** Roamind is a ChatGPT-style iPhone app where you chat with open-source models, choose which model to use, and keep your conversations under your control.

> 🚧 Early version: usable day to day, still growing. See [Current status](#current-status).

## Why Roamind

- **Model freedom:** instead of being locked into one model and its rules, you use open models and can switch between them.
- **Your conversations, your data:** your history lives on your own backend and database, not on another company's platform.
- **A real chat experience:** real-time responses, organized history, and control over how the assistant behaves.

## Features

### Available now

- Sign up and log in with email and password; the session stays signed in
- Streaming responses, appearing token by token
- Replies rendered as Markdown, with syntax-colored code blocks and a copy button
- Conversation history grouped by day, with search and swipe to delete
- Custom instructions for the account, and per conversation, from the settings screen
- Stop a response, regenerate the last one, and copy the text
- A single model, configured on the backend

### Next steps

- Model selection in the app, from a short list of curated models
- Memory across conversations
- Voice: speak and listen to responses
- Image and file attachments
- Password recovery
- Message content encryption
- Web version

## Architecture

The app never talks directly to the AI provider. Every conversation goes through the API, which authenticates the user, stores the messages, and streams the model's response back.

```mermaid
flowchart LR
  A[iOS App<br/>React Native + Expo] -->|HTTPS + SSE| B[API<br/>NestJS on Render]
  B --> C[(Postgres<br/>Neon)]
  B -->|OpenAI-compatible API| D[Open model<br/>Open Uncensored]
```

| Layer          | Technology                                                  |
| -------------- | ----------------------------------------------------------- |
| App            | React Native with Expo, Expo Router and NativeWind          |
| API            | NestJS, with SSE streaming                                  |
| Authentication | JWT (access and refresh tokens) and argon2 password hashing |
| Database       | Postgres on Neon, with Drizzle                              |
| API hosting    | Render (free tier)                                          |
| Model          | An open model served by Open Uncensored                     |
| Monorepo       | pnpm workspaces and Turborepo                               |

### Structure

```
apps/
  backend/      # NestJS API
  mobile/       # Expo app
packages/
  shared/       # Zod schemas and types shared by the API and the app
  api-client/   # typed API client used by the app
design/         # visual reference only
```

### Models

- The backend talks to Open Uncensored through its OpenAI-compatible API. The model name comes from `OPEN_UNCENSORED_MODEL`.
- The API key lives only on the backend, never in the app.
- The backend uses a provider interface, so the model or provider can be swapped without touching the rest of the system.
- The reply follows one system prompt: the conversation's instructions, else the account's, else Roamind's built-in prompt.

## Current status

The API is deployed at `https://roamind.onrender.com`, and the app runs in Expo Go until it is distributed through TestFlight. Switching models means changing `OPEN_UNCENSORED_MODEL` on Render, which redeploys the service.

The free Render instance sleeps after 15 minutes without traffic, and waking up takes 30 to 60 seconds. The app pings `/health` as soon as it opens, so the server starts waking up while you pick a conversation.

## Getting started

### Requirements

- Node 24 or newer, and pnpm 12.21 through corepack (`corepack enable`)
- A Neon project with two branches: the production branch and a `dev` branch
- An Open Uncensored API key
- Xcode with an iOS simulator, or Expo Go on an iPhone

```sh
pnpm install
```

### Environment files

Each process reads exactly one source. Nothing falls back to another file, so a missing value fails at startup instead of being picked up silently.

| Process                                     | Reads from                           | Database          |
| ------------------------------------------- | ------------------------------------ | ----------------- |
| Backend, local (`pnpm dev`)                 | `apps/backend/.env.local`            | Neon `dev` branch |
| Backend, local with production config       | `apps/backend/.env.production.local` | Neon production   |
| Backend on Render                           | Render dashboard variables           | Neon production   |
| App, `expo start`                           | `apps/mobile/.env.development`       | —                 |
| App, release build or `expo start --no-dev` | `apps/mobile/.env.production`        | —                 |

Copy `apps/backend/.env.example` into both backend files and `apps/mobile/.env.example` into both app files, then fill them in. All of them are git-ignored. Use a different `JWT_SECRET` for each backend file (`openssl rand -base64 48`).

### Run locally

```sh
pnpm --filter backend dev      # API on http://127.0.0.1:3000, Neon dev branch
pnpm --filter mobile start     # Expo; press i for the iOS simulator
```

`127.0.0.1` only reaches a simulator on the same Mac. To use Expo Go on an iPhone against the deployed API, run `npx expo start --no-dev` in `apps/mobile`, which loads `.env.production`.

To run the API locally with production config, ask for it explicitly:

```sh
cd apps/backend && ENV_FILE=.env.production.local pnpm dev
```

### Database migrations

```sh
pnpm db:generate                                         # after a schema change
pnpm db:migrate                                          # Neon dev branch
cd apps/backend && ENV_FILE=.env.production.local pnpm db:migrate   # production
```

Migrations follow the same `ENV_FILE` choice as the API and print the database host before connecting. Check it before production.

### Checks

```sh
pnpm lint && pnpm typecheck && pnpm test
```

The pre-commit hook only runs ESLint and Prettier on the staged files, so run these before opening a PR.

## Deploy

The API runs as a Render Web Service built from the repository root, and every push to `main` deploys it.

| Setting           | Value                                                                              |
| ----------------- | ---------------------------------------------------------------------------------- |
| Root directory    | empty (repository root)                                                            |
| Build command     | `corepack enable && pnpm install --frozen-lockfile && pnpm --filter backend build` |
| Start command     | `pnpm --filter backend start`                                                      |
| Health check path | `/health`                                                                          |
| Variables         | `NODE_VERSION=24`, plus every key in `apps/backend/.env.example` except `PORT`     |

Render injects `PORT`. Run new migrations against production before or right after the deploy that needs them.
