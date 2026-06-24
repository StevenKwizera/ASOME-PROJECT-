# ASOME Residence Management System (ARMS)

A full-stack web application for managing student residences at **ASOME** — room allocation, billing, attendance, sickbay, maintenance, permissions, and role-based operations in one dashboard.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-4.9-3178C6?logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)
![Material UI](https://img.shields.io/badge/MUI-7-007FFF?logo=mui&logoColor=white)

---

## Overview

ARMS centralizes day-to-day residence operations for administrators, monitors, floor leaders, students, sickbay staff, maintenance crews, and finance officers. Each role sees a tailored navigation menu and dashboard with permissions enforced on every route.

**Live URLs (local development)**

| Service   | URL |
|-----------|-----|
| Frontend  | http://localhost:3000 |
| Backend   | http://localhost:5001 |
| Health    | http://localhost:5001/api/health |

---

## Features

### Core modules

- **Dashboard** — Role-specific KPIs, quick actions, and activity summaries
- **User & student management** — Accounts, roles, student directory, and residence linkage
- **Residences & rooms** — Blocks, floors, capacity, conditions, and room inventory
- **Room allocation** — Assign, transfer, waiting list, check-in / check-out
- **Occupancy tracking** — Real-time vacancy, utilization, and exportable reports
- **Billing & payments** — Fees, invoices, balances, and payment recording
- **Maintenance** — Submit repair requests and manage work orders
- **Permissions & leave** — Movement, overnight, and leave request workflows
- **Sickbay** — Patient records, referrals, and health case escalation
- **Attendance** — Floor roll call and presence review
- **Notifications & announcements** — In-app alerts plus email/SMS hooks
- **Reports** — Operational and financial exports
- **Security & audit** — Login monitoring, audit logs, and permission overview
- **Settings** — RBAC configuration and system parameters

### Security

- Role-based access control (RBAC) on all protected routes
- Session management with timeout policy
- MFA verification flow (demo code: `123456`)
- Forgot / reset password screens

### Room request workflow

1. **Student** submits a request from **My Residence** or **Rooms**
2. **Monitor** or **Admin** approves, rejects, or assigns a room
3. Student receives in-app notification and email/SMS alert

---

## Tech stack

| Layer    | Technology |
|----------|------------|
| Frontend | React 19, TypeScript, React Router 7, Material UI 7, Recharts |
| Backend  | Node.js, Express 4, JSON file database |
| Tooling  | Create React App, Concurrently |

> **Note:** The backend is **Node.js / Express**, not Java or Spring Boot. Do not run `mvn spring-boot:run` in the `backend/` folder.

---

## Project structure

```
asome-residence-system/
├── frontend/                 React SPA (port 3000)
│   ├── src/
│   │   ├── pages/            Feature screens
│   │   ├── components/       Shared UI and layout
│   │   ├── contexts/         Auth state
│   │   ├── config/           Routes, navigation, role tasks
│   │   └── data/             Demo users and seed data
│   └── package.json
├── backend/                  Express REST API (port 5001)
│   ├── index.js              API routes
│   ├── db.js                 JSON persistence
│   ├── notify.js             Email / SMS stubs
│   ├── data/                 Auto-created database (gitignored)
│   └── package.json
├── package.json              Root scripts (run both apps)
└── README.md
```

---

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 18+ and npm

### Install dependencies

From the project root:

```bash
npm install
npm run install:all
```

### Run the system

**Option A — both services at once (recommended)**

```bash
npm run dev
```

**Option B — separate terminals**

```bash
# Terminal 1 — API
npm run server

# Terminal 2 — web app
npm start
```

Open http://localhost:3000 in your browser.

### Production build (frontend only)

```bash
npm run build
```

---

## Demo accounts

All demo accounts use the password **`ASOME@2026`**.

| Role | Email |
|------|-------|
| Administrator | herveh@asome.health |
| Student | princen@asome.health |
| Floor Leader | felis@asome.health |
| Monitor (female) | florance@asome.health |
| Monitor (male) | jerome@asome.health |
| Sickbay | nurse@asome.health |
| Maintenance | maint@asome.health |
| Finance | finance@asome.health |

On the login page, click a role chip to auto-fill credentials.

---

## API overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Service health check |
| `GET` | `/api/db` | Full database snapshot |
| `PUT` | `/api/db` | Merge database state |
| `GET/PUT` | `/api/db/:collection` | Read or replace a collection |
| `POST` | `/api/room-applications` | Submit a room request |
| `PATCH` | `/api/room-applications/:id/approve` | Approve a request |
| `PATCH` | `/api/room-applications/:id/reject` | Reject a request |
| `PATCH` | `/api/room-applications/:id/assign` | Assign a room |

The frontend proxies API calls to `http://localhost:5001` during development.

---

## Roles & permissions

| Role | Key capabilities |
|------|------------------|
| **Admin** | Full system access, users, security, settings |
| **Monitor** | Allocation, students, attendance, announcements |
| **Floor leader** | Floor attendance, permissions, sickbay escalation |
| **Student** | Profile, billing, maintenance, permissions, announcements |
| **Sickbay staff** | Patient records and health reports |
| **Maintenance staff** | Work orders and status updates |
| **Finance officer** | Billing, payments, financial reports |

---

## Environment variables

Optional backend configuration:

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `5001` | API listen port |

Email and SMS delivery use stub implementations in development (`backend/notify.js`).

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `mvn spring-boot:run` fails | Backend is Node.js — use `npm run server` instead |
| Port 3000 already in use | Stop the other process or set `PORT=3001` for the frontend |
| Blank data on first run | Backend auto-creates `backend/data/` on startup |
| Login not working | Use demo emails above with password `ASOME@2026` |

---

## License

Proprietary to **ASOME** institution. All rights reserved.

---

## Author

**Steven Kwizera** — [GitHub @StevenKwizera](https://github.com/StevenKwizera)
