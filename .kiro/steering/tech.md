---
inclusion: always
---

# Marrow — Technical Stack & Constraints

## Locked Runtime & Dependencies

- **Runtime**: Node.js v24 + npm.
- **Build Tool**: Vite with `@vitejs/plugin-react`.
- **UI Framework**: React 19 + TypeScript (strict mode).
- **Styling**: Tailwind CSS v4 via `@tailwindcss/vite` (`@import "tailwindcss";` in `src/index.css`).
  - **Forbidden**: Tailwind v3 (`postcss.config.js`, `tailwind.config.js`).
- **Icons**: `lucide-react`.
- **Testing**: Vitest with `jsdom` environment (`tests/**/*.test.ts`).
- **Typography**: Google Fonts (`Space Grotesk`, `Fraunces`, `JetBrains Mono`).

## Backend, AI & Persistence Architecture

- **Deployment Target**: Vercel static SPA (`vercel.json` rewrites non-`/api/` routes to `/index.html`).
- **AI Endpoint**: Vercel serverless function at `/api/agent` for live model inference when an API key environment variable is configured.
- **Deterministic Local Fallback**: When `/api/agent` is unreachable, unconfigured, or times out, `src/core/` seamlessly falls back to a deterministic local responder so Marrow runs 100% client-side with zero required keys.
- **Zero External State or Database Dependencies**:
  - **No** Redux, Zustand, Jotai, MobX, XState, or React Query.
  - **No** external CRDT/WebSocket servers or sleeping databases.
  - Persistence uses browser `localStorage`; real-time synchronization uses native `BroadcastChannel` paired with URL `#room=` hash addressing (plus `storage` event fallback where appropriate).

## TypeScript Compiler Standards

- `"strict": true`
- `"noUnusedLocals": true`
- `"noUnusedParameters": true`
- `"noFallthroughCasesInSwitch": true`
- `"noEmit": true`
- `"moduleResolution": "bundler"`
- `"jsx": "react-jsx"`
