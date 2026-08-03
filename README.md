# AgencyDesk — Frontend

React + Vite + TypeScript + Tailwind CSS. Talks to the [backend](../agencydesk-backend) API.

## Setup

```bash
npm install
npm run dev
```

Runs at `http://localhost:5173`. The dev server proxies `/api/*` to `http://localhost:8000` (see
`vite.config.ts`), so start the backend first — see the backend README for setup.

## How it's structured

One React app, role-aware rather than two separate codebases for staff vs. clients:

- `src/auth/AuthContext.tsx` — holds the JWT + current user + the list of agencies/roles the user
  belongs to (`GET /api/agencies`)
- `src/auth/useCurrentAgency.ts` — resolves the `:agencyId` route param against that list to get the
  caller's role in the workspace currently being viewed
- `src/pages/AgencyPickerPage.tsx` — shown when a login resolves to more than one agency; this is the
  visible proof of "one person, two agencies" from the backend's identity model
- `src/pages/ProjectBoardPage.tsx`, `TaskDetailPage.tsx` — the same board/task views render for
  `agency_admin`, `agency_member`, and `client_user`; UI-level checks hide actions a role can't take
  (create task, change status, upload/approve files), but **the backend is the actual enforcement** —
  the UI hiding a button is a courtesy, not the security boundary

## Login as a seeded user

Run the backend's `scripts/seed.py` first, then sign in at `/login` with any of:

- `alice@acme.example` / `password123` — agency_admin at Acme Agency
- `mia@acme.example` / `password123` — agency_member at Acme Agency
- `carol@shared.example` / `password123` — client_user at Acme Agency **and** agency_member at Beta
  Agency (same login, agency picker shows both)

## Build

```bash
npm run build
```
