# Wantace Take-Home Task: Config-Driven Roof Estimator & Owner Panel
**Client**: Dale Whitmore, Northline Roofing & Exteriors (Columbus, OH)  
**Role**: SDE Intern Take-Home Task Build  

---

## 🚀 Overview

This repository contains a full-stack, production-ready, config-driven roof cost estimator and administrative owner panel built for **Northline Roofing & Exteriors**.

The system features **two distinct surfaces sharing a single backend and source of truth**:
1. **Surface 1: Public Homeowner Estimator (`/`)**: A dynamic multi-step wizard where homeowners submit details about their roof to calculate an instant cost estimate range. **Zero questions, labels, options, or rates are hardcoded in the front-end**; everything is fetched dynamically at runtime via `/api/config`.
2. **Surface 2: Owner & Accounting Panel (`/owner`)**: An authenticated admin dashboard designed specifically for non-technical users like Dale and Marcus the bookkeeper. It allows live-editing material rates, pitch multipliers, tear-off costs, question active toggles, question labels, viewing captured leads, exporting CSV records, auditing config history, and testing webhooks.

---

## 🛠️ Technology Stack

- **Framework**: Next.js 14 (App Router, React 18, TypeScript)
- **Styling**: TailwindCSS with modern glassmorphism aesthetic & responsive mobile UX
- **Backend / API**: Next.js Route Handlers (Node.js)
- **Database**: SQLite / JSON Atomic File Persistence Engine (`data/database.json`) with initial seed auto-loader
- **Authentication**: Secure HttpOnly Session Token Auth
- **Testing**: Jest + TS-Jest unit testing suite for the calculation engine

---

## 🔑 Test Credentials

To access the protected Owner & Accounting Panel (`/owner`):

- **Owner Login URL**: [`/owner/login`](http://localhost:3000/owner/login)
- **Username**: `admin`
- **Password**: `roofing2026`

---

## ⚡ How to Run Locally from a Clean Clone

### Prerequisites
- **Node.js**: v18.x or higher (tested on Node v22.19.0)
- **npm**: v9.x or higher

### Steps

1. **Clone the Repository**:
   ```bash
   git clone <repository-url>
   cd roof-estimator
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Start Development Server**:
   ```bash
   npm run dev
   ```

4. **Access Surfaces**:
   - **Public Homeowner Estimator**: [http://localhost:3000](http://localhost:3000)
   - **Owner Panel Login**: [http://localhost:3000/owner/login](http://localhost:3000/owner/login)

5. **Run Test Suite**:
   ```bash
   npm test
   ```

---

## ⚙️ Environment Variables (Optional)

The application includes safe default fallbacks out of the box. You can optionally create a `.env.local` file:

```env
ADMIN_USER=admin
ADMIN_PASS=roofing2026
PORT=3000
```

---

## 🌟 Implemented Features & Stretch Goals

- [x] **Zero Hardcoded Frontend**: 100% database API driven config schema.
- [x] **Server-Side Pricing Engine**: Prevents client-side tampering or logic leakage.
- [x] **Authenticated Owner Panel**: Protected login for non-technical users.
- [x] **Seed Data Initialization**: Auto-populates Config Version 3 and historical leads (`ld_1041`, `ld_0917`, `ld_1102`).
- [x] **Stretch Goal 1: Config Version History**: Audit log of all pricing changes, timestamps, editors, and diffs.
- [x] **Stretch Goal 2: Lead CSV Export**: One-click CSV download for Marcus the bookkeeper.
- [x] **Stretch Goal 3: Outbound Lead Webhook**: Fires automated POST notifications when new leads are captured, plus in-panel test ping tool.
- [x] **Stretch Goal 4: Dynamic Question Builder**: Owner can add brand new questions directly from the panel.
- [x] **Stretch Goal 5: Calculation Unit Tests**: Jest test suite covering formula edge cases.
