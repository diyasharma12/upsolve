# upsolve

A practice tracker for competitive programmers. Pulls your solved problems
straight from the Codeforces API, then gives you a GitHub-style activity
heatmap, rating/tag breakdowns, and a streak counter — plus a lightweight
spaced-repetition queue for problems you want to revisit later.

Built with Django REST Framework on the backend and React (Vite + TypeScript)
on the frontend.

## Why

Codeforces doesn't show you the shape of your own practice — which topics
you're strong in, whether you're actually solving daily, or which problems
you flagged to come back to and then forgot about. This tracks all of it
from one CF handle, no login required.

## Features

- **Sync** — pulls your full accepted-submission history from the public
  Codeforces API (`user.status`), deduped to first solve per problem.
- **Dashboard** — total solved, current/longest streak, an activity heatmap,
  rating distribution, and top tags, all computed server-side.
- **Problems** — searchable/filterable list of everything you've solved,
  color-coded by CF rating band.
- **Revisit queue** — flag any problem to revisit; "Solved again" reschedules
  it on an increasing interval (1 → 3 → 7 → 16 → 35 → 90 days), like a
  lightweight Anki for problems instead of flashcards.

## Stack

- **Backend**: Django 4.2, Django REST Framework, SQLite, `requests`
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Recharts, React Router

## Running locally

### Backend

```bash
cd backend
python3 -m venv ../venv   # if not already created
source ../venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173, type in any Codeforces handle, and hit
**Sync from Codeforces**.

## API

| Endpoint | Method | Description |
|---|---|---|
| `/api/sync/` | POST | `{ "handle": "tourist" }` — pulls and stores solved problems |
| `/api/problems/` | GET | List problems. Filters: `handle`, `tag`, `needs_revisit`, `min_rating`, `max_rating`, `search`, `ordering`, `page`, `page_size` |
| `/api/problems/:id/` | PATCH | Update revisit flag, note, or schedule |
| `/api/stats/?handle=` | GET | Streaks, heatmap, rating/tag distributions |

## Possible next steps

- LeetCode support (no official public API, would need the unofficial GraphQL endpoint)
- Per-user accounts instead of a single shared handle-scoped dataset
- Contest-day reminders based on the CF contest calendar
