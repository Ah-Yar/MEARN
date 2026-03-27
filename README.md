# ⚡ ZenExpense — Personal Finance Tracker

> A production-ready full-stack expense tracker built with the MEAN stack (MongoDB, Express, Angular 17+, Node.js), featuring JWT authentication, Angular Signals, and a Zen Dark Mode UI.

---

## 🗂️ Project Structure

```
zenexpense/
├── backend/                   # Node.js + Express API
│   ├── middleware/
│   │   └── auth.js            # JWT protect middleware
│   ├── models/
│   │   ├── User.js            # Mongoose User schema (bcrypt hashed passwords)
│   │   └── Expense.js         # Mongoose Expense schema (linked to userId)
│   ├── routes/
│   │   ├── auth.js            # POST /signup, POST /login, GET /me
│   │   └── expenses.js        # Full CRUD + /summary endpoint
│   ├── .env.example
│   ├── package.json
│   └── server.js              # Express entry point
│
└── frontend/                  # Angular 17+ standalone app
    └── src/
        ├── app/
        │   ├── components/
        │   │   ├── auth/
        │   │   │   ├── login/         # Login page
        │   │   │   └── signup/        # Signup page
        │   │   ├── dashboard/         # Summary + category breakdown
        │   │   ├── expenses/
        │   │   │   ├── expense-list/  # Filterable transaction list
        │   │   │   └── expense-modal/ # Add / Edit modal
        │   │   └── shared/
        │   │       └── sidebar/       # Glassmorphism sidebar
        │   ├── guards/
        │   │   ├── auth.guard.ts      # Redirects unauthenticated users
        │   │   └── guest.guard.ts     # Redirects authenticated users
        │   ├── interceptors/
        │   │   └── auth.interceptor.ts  # Attaches Bearer token to all requests
        │   ├── services/
        │   │   ├── auth.service.ts    # Auth state with Signals
        │   │   └── expense.service.ts # Expense CRUD + Signals state
        │   ├── app.component.ts
        │   ├── app.config.ts          # provideRouter, provideHttpClient, interceptors
        │   └── app.routes.ts
        ├── environments/
        │   └── environment.ts
        ├── styles.css                 # Tailwind + global styles
        └── main.ts
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Angular CLI 17+: `npm install -g @angular/cli`

---

### 1. Backend Setup

```bash
cd zenexpense/backend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your MONGO_URI and a strong JWT_SECRET

# Start development server
npm run dev
# → API running on http://localhost:5000
```

#### Environment Variables (`.env`)
| Variable        | Description                         | Default              |
|-----------------|-------------------------------------|----------------------|
| `PORT`          | Server port                         | `5000`               |
| `MONGO_URI`     | MongoDB connection string           | Required             |
| `JWT_SECRET`    | Secret key for signing JWTs         | Required (change!)   |
| `JWT_EXPIRES_IN`| JWT expiry duration                 | `7d`                 |
| `CLIENT_URL`    | CORS allowed origin                 | `http://localhost:4200` |

---

### 2. Frontend Setup

```bash
cd zenexpense/frontend

# Install dependencies
npm install

# Start development server
ng serve
# → App running on http://localhost:4200
```

---

## 🔌 API Reference

### Auth Endpoints

| Method | Endpoint          | Auth | Description        |
|--------|-------------------|------|--------------------|
| POST   | `/api/auth/signup`| ❌   | Register new user  |
| POST   | `/api/auth/login` | ❌   | Login, get JWT     |
| GET    | `/api/auth/me`    | ✅   | Get current user   |
| PATCH  | `/api/auth/me`    | ✅   | Update profile     |

#### POST `/api/auth/signup`
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "secret123"
}
```

#### POST `/api/auth/login`
```json
{
  "email": "jane@example.com",
  "password": "secret123"
}
```

**Response (both):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { "_id": "...", "name": "Jane Doe", "email": "jane@example.com" },
  "message": "Login successful."
}
```

---

### Expense Endpoints (all protected — require `Authorization: Bearer <token>`)

| Method | Endpoint                   | Description                           |
|--------|----------------------------|---------------------------------------|
| GET    | `/api/expenses`            | List expenses (filters + pagination)  |
| GET    | `/api/expenses/summary`    | Monthly totals + category breakdown   |
| POST   | `/api/expenses`            | Create expense                        |
| GET    | `/api/expenses/:id`        | Get single expense                    |
| PUT    | `/api/expenses/:id`        | Update expense                        |
| DELETE | `/api/expenses/:id`        | Delete expense                        |

#### GET `/api/expenses` — Query Parameters
| Param       | Type   | Description                    |
|-------------|--------|--------------------------------|
| `category`  | string | Filter by category             |
| `type`      | string | `expense` or `income`          |
| `startDate` | date   | Filter from date (ISO)         |
| `endDate`   | date   | Filter to date (ISO)           |
| `page`      | number | Page number (default: 1)       |
| `limit`     | number | Results per page (default: 20) |
| `sort`      | string | Sort field (default: `-date`)  |

#### POST `/api/expenses`
```json
{
  "title": "Grocery run",
  "amount": 45.50,
  "type": "expense",
  "category": "Food & Dining",
  "date": "2024-01-15",
  "note": "Weekly groceries"
}
```

---

## 🏗️ Architecture Highlights

### Backend
- **JWT Auth Flow**: Passwords hashed with `bcryptjs` (12 salt rounds). Tokens signed with HS256.
- **Ownership checks**: Every expense query includes `userId: req.user._id` — users can only access their own data.
- **Aggregation pipeline**: The `/summary` endpoint uses MongoDB `$group` aggregation for efficient monthly totals.
- **Mongoose indexes**: Compound indexes on `{ userId, date }` and `{ userId, category }` for fast filtering.

### Frontend
- **Signals-first**: All reactive state (`currentUser`, `expenses`, `summary`, `isLoading`) uses Angular 17+ Signals.
- **Functional interceptor**: `authInterceptor` (functional style) clones every request and adds the `Authorization` header.
- **Standalone components**: No NgModules — all components are standalone with explicit imports.
- **Lazy loading**: Routes use `loadComponent()` for code splitting.
- **Guard pair**: `authGuard` protects private routes; `guestGuard` prevents authenticated users from seeing login/signup.

---

## 🎨 Design System

| Token            | Value      | Usage                    |
|------------------|------------|--------------------------|
| Background       | `#0f172a`  | Page background          |
| Surface          | `#1e293b`  | Cards, modals            |
| Border           | `#334155`  | Card borders             |
| Primary          | `#38bdf8`  | Buttons, focus rings     |
| Success (Income) | `#10b981`  | Income amounts           |
| Danger (Expense) | `#fb7185`  | Expense amounts          |
| Text Primary     | `#f8fafc`  | Headings                 |
| Text Secondary   | `#94a3b8`  | Labels, meta             |

---

## 📦 Expense Categories
`Food & Dining` · `Transport` · `Utilities` · `Entertainment` · `Shopping` · `Healthcare` · `Education` · `Travel` · `Income` · `Other`

---

## 🔒 Security Checklist
- [x] Passwords hashed with bcrypt (12 rounds)
- [x] JWT stored in `localStorage` (use `httpOnly` cookies for higher security in production)
- [x] Every expense mutation verifies `userId` ownership
- [x] Password field excluded from all User queries by default (`select: false`)
- [x] CORS restricted to client origin
- [x] Mongoose validation on all schema fields
- [x] Global Express error handler (hides stack traces in production)
