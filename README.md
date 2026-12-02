# MoneyTrack — Personal Expense Tracker

A full-stack personal finance web app: record income and expenses, organize them by
category, and watch your balance, monthly trends and spending breakdown update from your
real data.

> Portfolio project built with **Laravel 12 REST API + Sanctum**, **React 19 + Vite**, and
> **MySQL**.

![MoneyTrack dashboard](docs/screenshots/02-dashboard.png)

---

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Demo account](#demo-account)
- [API reference](#api-reference)
- [Database design](#database-design)
- [Authentication flow](#authentication-flow)
- [Testing](#testing)
- [Security notes](#security-notes)
- [Deployment](#deployment)
- [Screenshots](#screenshots)
- [Roadmap](#roadmap)

---

## Features

**Authentication**
- Register, login, logout, "who am I" session restore
- Secure **Sanctum SPA cookie** sessions (HttpOnly, CSRF-protected — no tokens in localStorage)
- Protected React routes and protected API routes

**Dashboard**
- Total income, total expenses and current balance calculated from real records
- Income vs expense bar chart for the last 6 months
- Expense distribution by category (doughnut chart)
- Recent transactions and a quick "add transaction" action
- Graceful empty states and loading skeletons

**Transactions**
- Full CRUD with validation
- Filter by type, category, date range and description search
- Server-side pagination
- Income/expense visual treatment, confirmation before deleting

**Categories**
- Full CRUD with custom name, type, color and Lucide icon
- Deleting a category keeps its transactions (they become "Uncategorized")

**Settings**
- Update name and password
- Switch display currency between **USD ($)** and **KHR (៛)**

**Every new account** starts with 12 sensible default categories.

---

## Tech stack

| Layer     | Technology |
|-----------|------------|
| Frontend  | React 19, Vite 8, Tailwind CSS 4, React Router 7, Axios, Chart.js 4 + react-chartjs-2, Lucide React |
| Backend   | PHP 8.2, Laravel 12, Laravel Sanctum, Form Requests, API Resources, Eloquent ORM |
| Database  | MySQL / MariaDB (uses `DECIMAL(12,2)` for money) |
| Testing   | PHPUnit 11 (feature tests) |
| Tooling   | Composer, npm, Git, Postman (optional) |

> **Versions:** Tailwind is configured in CSS (`@theme`) via the official
> `@tailwindcss/vite` plugin — Tailwind v4 needs no `tailwind.config.js`.

---

## Architecture

Frontend and backend are **separate applications** connected only through a REST API.

```
┌────────────────────────┐        Axios (JSON + session cookie)        ┌────────────────────────┐
│   React SPA (Vite)     │  ───────────────────────────────────────▶  │   Laravel REST API     │
│   localhost:5173       │  ◀───────────────────────────────────────  │   localhost:8001       │
└────────────────────────┘             /api/*                         └───────────┬────────────┘
                                                                                 │ Eloquent
                                                                                 ▼
                                                                        ┌────────────────┐
                                                                        │  MySQL         │
                                                                        │  moneytrack    │
                                                                        └────────────────┘
```

**Why a separate backend?** It mirrors how real teams work (API + SPA), keeps the
frontend reusable (web/mobile), and lets you deploy each part independently.

---

## Project structure

```
Money/
├── backend/                    # Laravel 12 API
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/    # Auth, Category, Transaction, Dashboard, Profile
│   │   │   ├── Requests/       # Form Request validation
│   │   │   └── Resources/      # JSON shaping (User, Category, Transaction)
│   │   ├── Models/             # User, Category, Transaction
│   │   └── Services/           # DefaultCategories (starter categories)
│   ├── database/
│   │   ├── migrations/         # users, categories, transactions, ...
│   │   ├── factories/          # test/demo factories
│   │   └── seeders/            # DemoUserSeeder (six months of data)
│   ├── routes/api.php          # All API endpoints
│   └── tests/Feature/          # PHPUnit feature tests
│
├── frontend/                   # React 19 + Vite SPA
│   └── src/
│       ├── components/
│       │   ├── common/         # Button, Modal, ConfirmDialog, Pagination, ...
│       │   ├── dashboard/      # SummaryCards, MonthlyChart, CategoryChart
│       │   ├── transactions/   # Table, filters, form modal
│       │   ├── categories/     # Cards, form modal
│       │   └── layout/         # AppLayout, Sidebar, Topbar, AuthShell
│       ├── context/            # AuthContext, ToastContext
│       ├── hooks/              # useAuth, useToast
│       ├── pages/              # Login, Register, Dashboard, Transactions, ...
│       ├── services/api.js     # Axios instance + CSRF helper
│       ├── utils/              # money/date formatting, icons, error messages
│       └── App.jsx             # Routing + route guards
│
├── docs/screenshots/           # UI screenshots used in this README
└── README.md
```

---

## Getting started

### Prerequisites

- PHP **8.2+** with `pdo_mysql`, `mbstring`, `openssl`, `fileinfo`, `curl`
- Composer 2
- Node.js **20+** and npm
- MySQL 8 / MariaDB 10.4+

### 1. Database

```bash
mysql -u root -e "CREATE DATABASE moneytrack CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

> Start MySQL first (e.g. XAMPP: `C:\xampp\mysql\bin\mysqld.exe --defaults-file=...`).

### 2. Backend (Laravel API)

```bash
cd backend
composer install
cp .env.example .env          # Windows: copy .env.example .env
php artisan key:generate
# edit .env if your DB credentials differ (DB_USERNAME / DB_PASSWORD)
php artisan migrate:fresh --seed
php artisan serve --port=8001
```

The API runs at **http://localhost:8001**.
`--seed` creates the demo account with six months of transactions.

> **Port note:** this project uses **8001** because port 8000 was taken on the
> development machine. If you prefer 8000, change `APP_URL` in `backend/.env`,
> `VITE_API_URL` in `frontend/.env`, and the `SANCTUM_STATEFUL_DOMAINS` if needed.

### 3. Frontend (React)

```bash
cd frontend
npm install
cp .env.example .env          # Windows: copy .env.example .env
npm run dev
```

Open **http://localhost:5173**.

> Use `localhost` (not `127.0.0.1`) in the browser. Sanctum's session cookie is set
> for `localhost`, so mixing hostnames will break authentication.

---

## Demo account

After `php artisan migrate:fresh --seed`:

| Email | Password |
|-------|----------|
| `demo@moneytrack.test` | `password` |

New registrations also get a full set of starter categories automatically.

---

## API reference

Base URL: `http://localhost:8001/api`
All authenticated endpoints rely on the **session cookie** (no Bearer token).
Requests that change state also need the `X-XSRF-TOKEN` header (the frontend handles this).

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/register` | Create account, seed categories, sign in |
| `POST` | `/login` | Sign in |
| `POST` | `/logout` | Sign out (auth) |
| `GET`  | `/user` | Current user (auth) |
| `PUT`  | `/profile` | Update name / currency / password (auth) |

### Categories (all require auth)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/categories` | List categories (`?type=income\|expense`) |
| `POST` | `/categories` | Create |
| `GET` | `/categories/{id}` | Show |
| `PUT` | `/categories/{id}` | Update |
| `DELETE` | `/categories/{id}` | Delete (transactions are kept) |

### Transactions (all require auth)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/transactions` | List with filters + pagination |
| `POST` | `/transactions` | Create |
| `GET` | `/transactions/{id}` | Show |
| `PUT` | `/transactions/{id}` | Update |
| `DELETE` | `/transactions/{id}` | Delete |

Supported query parameters for `GET /transactions`:

```
?type=expense
?category_id=3
?start_date=2026-01-01&end_date=2026-01-31
?search=food
?per_page=10&page=2
```

### Dashboard (requires auth)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/dashboard` | Totals, 6-month chart data, category breakdown, recent items |

Example response:

```json
{
  "currency": "USD",
  "total_income": "15000.00",
  "total_expense": "4778.96",
  "balance": "10221.04",
  "monthly": [
    { "month": "2026-07", "label": "Jul", "income": 2500, "expense": 640.12 }
  ],
  "expense_by_category": [
    { "category_id": 1, "name": "Food & Dining", "color": "#f97316", "icon": "utensils", "total": "912.40" }
  ],
  "recent_transactions": []
}
```

### Status codes

| Code | Meaning |
|------|---------|
| `200` | OK |
| `201` | Created |
| `204` | No content (delete / logout) |
| `401` | Unauthenticated |
| `404` | Not found **or not yours** (ownership is enforced by scoping) |
| `422` | Validation failed (`errors` object maps field → messages) |
| `429` | Too many login attempts (throttled) |

---

## Database design

```mermaid
erDiagram
    USERS ||--o{ CATEGORIES : owns
    USERS ||--o{ TRANSACTIONS : records
    CATEGORIES ||--o{ TRANSACTIONS : groups

    USERS {
        bigint id PK
        string name
        string email UK
        string password
        enum currency "USD|KHR"
        timestamp created_at
    }
    CATEGORIES {
        bigint id PK
        bigint user_id FK
        string name
        enum type "income|expense"
        string color
        string icon
    }
    TRANSACTIONS {
        bigint id PK
        bigint user_id FK
        bigint category_id FK "nullable"
        decimal amount "12,2"
        enum type "income|expense"
        text description
        date transaction_date
    }
```

Key decisions:

- **`DECIMAL(12,2)` for money** — never `FLOAT`, so values stay exact.
- **Foreign keys**: `transactions.user_id → users.id ON DELETE CASCADE`;
  `transactions.category_id → categories.id ON DELETE SET NULL` (deleting a category never
  destroys financial history).
- **Indexes** on `(user_id, transaction_date)`, `(user_id, type)`, `(user_id, category_id)`
  and a unique `(user_id, name, type)` on categories.
- **`user_id` is never accepted from the client** — it is always taken from the
  authenticated session.

---

## Authentication flow

MoneyTrack uses Sanctum's **stateful SPA mode** (secure cookies), not API tokens:

1. The SPA calls `GET /sanctum/csrf-cookie` to receive the `XSRF-TOKEN` cookie.
2. It posts credentials to `/api/login` with `withCredentials: true`.
3. Laravel starts a session and sets an **HttpOnly** session cookie — JavaScript can never
   read it (so XSS cannot steal the session).
4. Axios automatically sends the `X-XSRF-TOKEN` header on state-changing requests, and the
   browser sends the session cookie on every request.
5. `auth:sanctum` middleware validates the session on protected routes.

On refresh, `AuthContext` calls `GET /api/user` to restore the user from the cookie.

> Sanctum only treats a request as stateful when it carries an `Origin`/`Referer` header —
> exactly what a browser sends. Direct tools like `curl` must add
> `-H "Origin: http://localhost:5173"`.

---

## Testing

### Backend

```bash
cd backend
php artisan test
```

The suite uses SQLite `:memory:` and covers **32 tests / 131 assertions**:

- registration (default categories, hashed password, duplicate email, weak password)
- login success/failure, logout, guest access to protected routes
- category CRUD, duplicate names, validation, cross-user isolation
- deleting a category keeps its transactions
- transaction CRUD, amount/date/type validation, category ownership + type matching
- spoofed `user_id` is ignored
- filtering (type, category, date range, search) and pagination
- dashboard totals, balance, scoping and empty state
- profile update, currency validation and password change

### Frontend

Manually verified end-to-end in a real headless Chrome session (14/14 flows):

login → dashboard totals → add/delete transaction → search filter → create/delete
category → switch currency to KHR and back → logout → register empty account →
mobile sidebar navigation.

---

## Security notes

- Passwords hashed with Laravel's `password => hashed` cast (bcrypt).
- Every query is scoped to the authenticated user; other users' records return `404`.
- Form Requests validate all input; `user_id` is not mass-assignable.
- CSRF protection + CORS restricted to the frontend origin with credentials.
- Session cookie is `HttpOnly` + `SameSite=Lax`; nothing sensitive in localStorage.
- `.env` files are git-ignored; `.env.example` documents the required keys.
- Login/register are rate-limited (`throttle:10,1`).
- `APP_DEBUG=false` in production (see below).

---

## Deployment

Production target: **React on Vercel**, **Laravel API on Render (Docker)**,
**Postgres on Neon**. The browser only ever talks to the Vercel domain; Vercel
proxies `/api` and `/sanctum` to Render, so Sanctum's session cookie stays
first-party (no `SameSite=None`, no cross-site CORS).

### 1. Neon database

Already provisioned. Use the **direct** (non-`-pooler`) endpoint; the
credentials go into Render's environment variables in step 2.

### 2. API on Render

1. Render → **New → Blueprint**, connect this repo (it reads `render.yaml`).
2. Fill in the variables marked `sync: false`:

   | Variable | Value |
   | --- | --- |
   | `APP_KEY` | `php artisan key:generate --show` |
   | `APP_URL` | the Render URL, e.g. `https://moneytrack-api.onrender.com` |
   | `FRONTEND_URL` | the Vercel URL, e.g. `https://moneytrack.vercel.app` |
   | `SANCTUM_STATEFUL_DOMAINS` | the Vercel host only, e.g. `moneytrack.vercel.app` |
   | `DB_HOST` / `DB_DATABASE` / `DB_USERNAME` / `DB_PASSWORD` | Neon credentials |

3. Deploy. The container runs `php artisan migrate --force` on boot; the Neon
   schema is already seeded with the demo user.

Free instances sleep after 15 minutes of inactivity, so the first request
afterwards takes ~30–60 s.

### 3. Frontend on Vercel

1. Vercel → **Add New → Project** → import this repo.
2. **Root Directory**: `frontend`. Framework preset: Vite.
   Build command `npm run build`, output directory `dist`.
3. In `frontend/vercel.json`, replace `REPLACE-WITH-RENDER-URL` with the Render
   URL from step 2 (no trailing slash), then deploy.
4. Do **not** set `VITE_API_URL` — production builds call the API on the same
   origin through the rewrites.

### Checklist

- [ ] `APP_ENV=production`, `APP_DEBUG=false`
- [ ] `SESSION_SECURE_COOKIE=true`, `SESSION_DOMAIN` unset (host-only cookie)
- [ ] `SANCTUM_STATEFUL_DOMAINS` = Vercel host, `FRONTEND_URL` = Vercel origin
- [ ] `frontend/vercel.json` rewrites point at the live Render URL
- [ ] Never commit `.env` (only `.env.example`)

---

## Screenshots

| Login | Dashboard |
|-------|-----------|
| ![Login](docs/screenshots/01-login.png) | ![Dashboard](docs/screenshots/02-dashboard.png) |

| Transactions | Categories |
|--------------|------------|
| ![Transactions](docs/screenshots/03-transactions.png) | ![Categories](docs/screenshots/04-categories.png) |

| Settings | Empty state |
|----------|-------------|
| ![Settings](docs/screenshots/05-settings.png) | ![Empty](docs/screenshots/06-empty-dashboard.png) |

| Mobile |
|--------|
| ![Mobile](docs/screenshots/07-mobile.png) |

---

## Roadmap

Phase 2 ideas (not required for the MVP):

- Monthly / date-range reports and CSV export
- Monthly category budgets with progress bars
- Dark mode
- Recurring transactions

---

## Local development note

`php artisan serve` uses PHP's built-in server, which is single-threaded. On Windows it
processes one request at a time, so the first navigation can take a moment. This affects
local development only — production uses PHP-FPM/Apache with real concurrency.
