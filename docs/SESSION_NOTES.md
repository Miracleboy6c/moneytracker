# MoneyTrack — Session Handoff

**Last updated:** 2026-12-01
**Status:** MVP complete and verified. Remaining work is publish/deploy only.

This file exists so that a future session (or the project owner) can pick up exactly
where this one stopped. Delete it once you no longer need it.

---

## Where the project is

| Item | State |
|------|-------|
| Laravel API (backend) | ✅ Done — runs on `http://localhost:8001` |
| React app (frontend) | ✅ Done — runs on `http://localhost:5173` |
| MySQL database | ✅ Done — database `moneytrack`, seeded with demo data |
| Auth (Sanctum cookies) | ✅ Done |
| Dashboard + charts | ✅ Done (real data) |
| Transactions CRUD/filter/pagination | ✅ Done |
| Categories CRUD | ✅ Done |
| Settings (name, password, USD/KHR) | ✅ Done |
| Backend tests | ✅ 32 passing (131 assertions) |
| Browser E2E verification | ✅ 14 flows passed |
| README + screenshots | ✅ Done |
| Git history | ✅ 8 commits on `master` |
| **GitHub upload** | ⛔ Not done — needs user's GitHub/gh login |
| **Deployment** | ⛔ Not done — needs a host + credentials |

---

## How to run it yourself

MySQL must be running first (XAMPP control panel → Start MySQL), then:

```bash
# Terminal 1 — API
cd backend
php artisan serve --port=8001

# Terminal 2 — frontend
cd frontend
npm run dev
```

Open **http://localhost:5173**.

> Use `localhost`, not `127.0.0.1` — Sanctum's cookie is scoped to `localhost`.

---

## Demo login

| Email | Password |
|-------|----------|
| `demo@moneytrack.test` | `password` |

Reset demo data anytime:

```bash
cd backend
php artisan migrate:fresh --seed
```

---

## Verified commands (safe to re-run)

```bash
cd backend && php artisan test      # -> 32 passed
cd frontend && npm run build        # -> production build succeeds
```

---

## Key decisions made this session

- **Auth:** Sanctum *stateful SPA cookies* (HttpOnly session + CSRF), not API tokens.
  Frontend calls `/sanctum/csrf-cookie`, then Axios sends credentials + `X-XSRF-TOKEN`.
- **Money:** `DECIMAL(12,2)`; dashboard balance uses `bcsub` (bcmath) to avoid float errors.
- **Category delete:** `ON DELETE SET NULL` — transactions are kept and become
  "Uncategorized". Financial history is never destroyed.
- **Ownership:** every query scoped via `$request->user()->transactions()`; foreign IDs
  return 404; `user_id` is not mass-assignable.
- **Currency:** per-user `USD`/`KHR` preference (display only, no conversion).

### Deviations from the original brief (intentional, documented in README)

1. **API on port 8001** — port 8000 was occupied by an unrelated Python service.
2. **Tailwind v4** (CSS-first `@theme`, no `tailwind.config.js`) — current stable + Vite 8.

---

## Bugs found and fixed during verification

- `500` on `POST /transactions` — controller return type was `Resource` but returned
  `JsonResponse`. Fixed in both controllers.
- Seeder created one future-dated transaction — capped at today.
- Dashboard fetched categories on load though only used by the modal — now lazy-loaded.

---

## Next steps (when resumed)

1. **Publish to GitHub** — `gh repo create moneytrack --public --source=. --push`
   (needs `gh auth login` first). `.env` is git-ignored; `.env.example` is committed.
2. **Deploy** — follow the "Deployment" section of `README.md`
   (backend on PHP-FPM/Nginx, frontend static `dist/`).
3. **Optional Phase 2** — CSV export, monthly budgets, dark mode.

---

## File map (quick orientation)

- API endpoints: `backend/routes/api.php`
- Business logic: `backend/app/Http/Controllers/`
- Validation: `backend/app/Http/Requests/`
- Dashboard math: `backend/app/Http/Controllers/DashboardController.php`
- Starter categories: `backend/app/Services/DefaultCategories.php`
- Frontend routes/guards: `frontend/src/App.jsx`
- Axios setup / CSRF: `frontend/src/services/api.js`
- Auth state: `frontend/src/context/AuthContext.jsx`
