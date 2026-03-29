# Mini Sentiment Widget

A simple feedback widget where users select a rating (1–5) and optionally leave a comment. Submissions are summarised with a total count, average rating, and the 3 most recent comments.

---

## Stack

- **Frontend** — React 18, plain inline styles, no UI library
- **Backend** — Node.js + Express, in-memory store (no database required)

---

## Architecture

```
frontend/src/
├── config.js          ← single source of truth for mode and settings
├── components/        ← presentational only, no business logic
├── hooks/
│   └── useFeedback.js ← all business logic lives here
└── services/
    └── apiService.js  ← all HTTP calls, returns {data, error}, never throws
```

**Key decisions:**

**`config.js` as the control plane** — mode (`online`/`offline`), API URL, timeout, and cooldown are all defined in one file. Components and hooks import from it; nothing reads `process.env` directly except config itself.

**`useFeedback` hook** — all state and submission logic is kept out of components. Components only receive state and handlers as props, making them easy to test in isolation and swap out independently.

**`apiService` never throws** — every API call returns `{ data, error }`. The hook checks `error` and decides what to show. This avoids try/catch scattered through the codebase and makes error handling explicit.

**Online / offline modes are a hard switch** — there is no "auto-detect" or silent fallback. The mode is set deliberately in `config.js` (defaulting to the `REACT_APP_MODE` env variable). This makes the behaviour predictable and easy to reason about:

- `offline` — no network calls are ever made; the widget is fully self-contained
- `online`  — all submissions go to the backend; errors are surfaced to the user

**Component tests are separate from integration tests** — unit tests for each component mock nothing and test only rendering and prop behaviour. The integration test mounts the full widget tree in offline mode to test the end-to-end submission flow without needing a real backend.

---

## Setup & Run

### Prerequisites
- Node.js 18+ and npm 9+

### 1. Clone the repo

```bash
git clone https://github.com/<your-username>/sentiment-widget.git
cd sentiment-widget
```

### 2. Configure the mode

**Option A — `.env.local` file (recommended)**

Create `frontend/.env.local` (never committed to Git):
```
REACT_APP_MODE=offline
REACT_APP_API_URL=http://localhost:5000
```

**Option B — edit `frontend/src/config.js` directly**
```js
const config = {
  mode: process.env.REACT_APP_MODE || "online",  // change fallback here
  ...
};
```

| Mode | Behaviour |
|---|---|
| `"online"` | Submissions sent to the Node.js backend. Backend must be running. |
| `"offline"` | Submissions stored in React state only. No backend needed. Data lost on refresh. |

### 3. Start the backend *(online mode only)*

```bash
cd backend
npm install
cp .env.example .env
npm run dev
# Running at http://localhost:5000
```

### 4. Start the frontend

```bash
cd frontend
npm install
npm start
# Opens at http://localhost:3000
```

> **Offline mode?** Skip step 3 — just set `REACT_APP_MODE=offline` and run the frontend alone.

### Run both with Docker Compose

```bash
docker compose up
# Frontend → http://localhost:3000
# Backend  → http://localhost:5000
```

---

## Testing

### Backend tests

```bash
cd backend
npm test
```

Covers all API endpoints, input validation, and the in-memory store.

### Frontend tests

```bash
cd frontend
npm test
# Press 'a' to run all tests
```

Unit tests cover each component individually. The integration test (`SentimentWidget.integration.test.jsx`) mounts the full widget in **offline mode** and tests the complete submission flow — validation, success banner, cooldown, summary update, and form reset — without needing a running backend.

### Manual testing — offline mode

1. Set `REACT_APP_MODE=offline` in `frontend/.env.local`.
2. Start only the frontend (`npm start`). No backend needed.
3. The widget shows an **offline** badge and a banner.
4. Submit a rating — the summary updates instantly in the browser.
5. Refresh the page — data is gone (session only).

### Manual testing — online mode

1. Set `REACT_APP_MODE=online` in `frontend/.env.local` (or remove the file).
2. Start the backend, then the frontend.
3. Submit a rating and verify the summary updates.
4. Confirm the submission reached the backend:

```bash
curl -s http://localhost:5000/api/summary | jq
```

### Seed test data (online mode)

```bash
for rating in 5 4 3 5 2; do
  curl -s -X POST http://localhost:5000/api/feedback \
    -H "Content-Type: application/json" \
    -d "{\"rating\": $rating, \"comment\": \"Test comment $rating\"}" > /dev/null
done

curl -s http://localhost:5000/api/summary | jq
```
