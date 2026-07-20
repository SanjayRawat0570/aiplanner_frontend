# PlanPilot — Frontend (Next.js)

The PlanPilot web client: Next.js 14 (App Router), React 18, TypeScript
(strict), and Tailwind CSS. Recharts is included for the Phase 2 analytics
dashboard.

## Setup

```bash
npm install
cp .env.example .env.local     # NEXT_PUBLIC_API_URL=http://localhost:8000
npm run dev                    # http://localhost:3000
```

Make sure the backend is running first (see `../backend/README.md`).

## Scripts

| Command             | Description                          |
| ------------------- | ------------------------------------ |
| `npm run dev`       | Start the dev server.                |
| `npm run build`     | Production build.                    |
| `npm run start`     | Serve the production build.          |
| `npm run typecheck` | TypeScript strict type checking.     |
| `npm run lint`      | Next.js ESLint.                      |

## Structure

```
src/
├── app/
│   ├── layout.tsx        # providers (Auth, Toast) + global styles
│   ├── page.tsx          # redirects based on auth state
│   ├── login/            # login page
│   ├── register/         # registration page
│   └── today/            # Today view (core Phase 1 screen)
├── components/           # AppShell, Timeline, TaskItem, ProgressBar, PromptBox, …
├── context/AuthContext.tsx  # current user + login/register/logout
├── lib/
│   ├── api.ts            # typed API client w/ automatic token refresh
│   ├── auth.ts           # token storage (localStorage)
│   └── format.ts         # time/date/category helpers
└── types/index.ts        # types mirroring backend schemas
```

## Auth strategy

- Access + refresh tokens are stored in `localStorage` (see `lib/auth.ts`).
- `lib/api.ts` attaches the access token automatically and, on a `401`,
  transparently refreshes once and replays the request. If refresh fails, tokens
  are cleared and the user is sent to `/login`.

## Notes

- Loading states use skeletons; errors surface as toasts.
- Task status updates are **optimistic** — the UI updates instantly and
  reconciles with the server's recomputed plan (rolling back on error).
- Dark mode is wired in Tailwind (`darkMode: "class"`) for Phase 4.

## Deploy (Vercel)

1. Import the `frontend/` directory as a Vercel project.
2. Set `NEXT_PUBLIC_API_URL` to your deployed backend URL.
3. Deploy — Next.js is auto-detected.
