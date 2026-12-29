# DispatchFlow Console — Logistics & Delivery Route Dispatch Console

A single-page React + TypeScript + Material UI last-mile logistics console connecting **Dispatch Managers (Admin)** and **Delivery Drivers (Normal User)** through Firebase Authentication, DummyJSON seed hydration, and a normalized Redux Toolkit client-side store with `localStorage` persistence.

## Features

- **Strict 3-Route RBAC Architecture**
  - `/login` — Firebase Email/Password sign-in with field validation, error feedback, loading indicators, and one-click **Fill Demo Credentials** helpers for both roles.
  - `/admin` — **Dispatch Manager MIS Console** (Admin only): executive MIS KPI overview (`Total Manifest Volume`, `Active Out for Delivery`, `Delivery SLA Completion`, `Portfolio COD Value`), split-screen drag-and-drop assignment board (`Unassigned Shipments Pool` ↔ `Active Driver Queue`), and a 10-column Master Shipment Table with sticky left/right columns, text truncation with `Tooltip`s, parcel `Popover` previews, expandable nested manifest rows, status breakdown chips, search/multi-filters, and inline Priority/Status editing.
  - `/workspace` — **Delivery Driver Workspace** (Normal User only): live memoized KPI cards (`Assigned Stops`, `Completed Deliveries`, `Remaining COD Cash`), vertical drag-and-drop route sequencing, expandable parcel manifest tables, and delivery execution actions (`Deliver` / `Fail` with required failure note dialog).
- **Live Cross-Role Synchronization**
  - Normalized Redux Toolkit store (`createEntityAdapter`) hydrated from DummyJSON (`/users?limit=25` + `/carts?limit=20`) when empty, persisted to `localStorage`, and synchronized across tabs and role switches.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite
- **UI Library:** Material UI (`@mui/material`, `@mui/icons-material`)
- **State Management:** Redux Toolkit (`@reduxjs/toolkit`, `react-redux`)
- **Authentication:** Firebase Authentication (`firebase/auth`)
- **Drag & Drop:** `@dnd-kit/core`, `@dnd-kit/sortable`
- **Routing:** `react-router-dom`
- **Testing:** Vitest

---

## Demo Account Credentials

Create these two **Email/Password** users in your Firebase project (or configure custom demo emails in `.env`):

| Role | Route | Email | Password |
| :--- | :--- | :--- | :--- |
| **Admin (Dispatch Manager)** | `/admin` | `admin@dispatch.demo` | `Admin@1234` |
| **Normal User (Delivery Driver)** | `/workspace` | `driver@dispatch.demo` | `Driver@1234` |

> Both credential pairs are wired into the **Fill Admin Demo** and **Fill Driver Demo** buttons on `/login`.

---

## Local Setup Instructions

### 1. Clone and install dependencies

```bash
git clone <your-public-repo-url>
cd "logistics-dispatch-console"
npm install
```

### 2. Configure Firebase Authentication & Environment Variables

1. Go to [Firebase Console](https://console.firebase.google.com/) and create (or select) a project.
2. Navigate to **Authentication → Sign-in method** and enable **Email/Password**.
3. Under **Authentication → Users**, add the two test accounts above (`admin@dispatch.demo` / `Admin@1234` and `driver@dispatch.demo` / `Driver@1234`).
4. Under **Project Settings → General → Your apps**, register a Web App and copy your config values.
5. Copy `.env.example` to `.env` and fill in your Firebase values:

```bash
cp .env.example .env
```

Template (`.env.example`):

```dotenv
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project-id.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_firebase_app_id

VITE_ADMIN_EMAIL=admin@dispatch.demo
VITE_ADMIN_PASSWORD=Admin@1234
VITE_DRIVER_EMAIL=driver@dispatch.demo
VITE_DRIVER_PASSWORD=Driver@1234

VITE_DEMO_DRIVER_UID=
```

### 3. Run locally

```bash
npm run dev
```

### 4. Verify lint, tests, and production build

```bash
npm run lint
npm test
npm run build
```

---

## Deploying to Vercel

This repository is pre-configured for Vercel SPA hosting via [`vercel.json`](./vercel.json), which rewrites all routes (`/login`, `/admin`, `/workspace`) to `index.html`.

1. Push the repository to GitHub.
2. Import the project in [Vercel](https://vercel.com/new) (Framework Preset: **Vite**).
3. Add all environment variables from `.env.example` (`VITE_FIREBASE_*`, `VITE_ADMIN_*`, `VITE_DRIVER_*`) in **Project Settings → Environment Variables**.
4. Deploy — or deploy directly via Vercel CLI:

```bash
vercel --prod
```

---

## Project Structure

```text
src/
├── components/
│   ├── admin/         # Split-screen DispatchBoard, Toolbar, MasterShipmentTable
│   ├── common/        # Reusable StatusChip, PriorityChip, ManifestDetailsTable
│   ├── layout/        # Shared AppLayout with role-aware AppBar & Logout
│   └── workspace/     # DriverKpiCards, SortableStopCard, FailureReasonDialog
├── config/            # Typed env & RBAC email mapping helpers
├── pages/             # LoginPage, AdminConsolePage, DriverWorkspacePage
├── routes/            # Strict URL route guards (RequireRole, RedirectIfAuthenticated)
├── services/          # Firebase Auth wrapper & DummyJSON seeding/merging layer
├── store/             # Redux Toolkit slices, normalized entity adapter, memoized selectors
├── theme/             # Custom Material UI theme
├── types/             # Shared TypeScript interfaces
└── utils/             # Formatters and semantic badge styles
```
