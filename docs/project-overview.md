# ReFoss — Project Summary & Setup Notes

Summary of the initial specification review, architecture decisions, and project scaffolding for **ReFoss** (Multi-Tenant Resort Management SaaS Platform).

---

## 1. Source Specifications
- [Resort Management Software – Finali.txt](../Resort%20Management%20Software%20%E2%80%93%20Finali.txt) — Finalized System Specification v1.0
- [Superadmin-Refosf.txt](../Superadmin-Refosf.txt) — Super Admin Phase 1 Menu & Fields

---

## 2. Core Concept & Business Rules
- **Concept:** Multi-Tenant Resort Management SaaS Platform covering online booking, subscription management, digital QR tickets, RFID access, guest wallets, food entitlements, and POS.
- **Hierarchy:** `Multiple Clients → Multiple Resorts → Multiple Branches`
- **Client onboarding:** Resort owners register online, select a subscription plan, and pay. Approval mode is configurable (**Automatic** or **Manual**). Payment status and approval decision are stored as separate fields.
- **One booking = One barcode:** Bookings can include multiple guests, with a single booking-level barcode that must not expose personal/payment data directly and is validated server-side with replay protection.
- **One guest = One RFID band:** Assigned and activated individually at check-in; band assignment history is preserved (never overwritten).
- **Guest-linked wallet:** Wallet remains tied to the guest even if their RFID band is replaced.
- **Food entitlements:** Booking food preferences (`Lunch included`, `No food included`, `Additional paid food`, `Lunch + paid food`) carry into the RFID system and consumption is tracked per guest.
- **Reliability & security rules:** Idempotent payment callbacks, wallet debits, and RFID scans; duplicate check-in prevention; backend enforcement of resort/branch access; no unverified offline wallet deductions; audited refunds/adjustments.

---

## 3. Super Admin Phase 1 Scope
- **Dashboard:** Filter bar (Admin, Module, Activity Type, Date Range) + KPIs (Active Clients, Expired Clients, Upcoming Renewals, Total Resorts).
- **Masters:** Resort types (Water Park, Water Resort), Payment methods (Cash, Card, UPI), Tenure (Monthly, Quarterly, Semi-Annually, Annually, Multi-Year), Food types (Veg, Non-Veg, Jain), Service categories, Geography (Pincode with `projectzen` reference, Country, State, City), Plans (pricing, billing cycle, max branches/users), Roles/designations, Departments, and Country-wise tax mapping.
  - **Pricing rule:** Foreign price is `5×` India's price.
- **Services & Products:** Name, Slug, Image, Description, Price, Discount (%), Final Price.
- **Client List:** Company, GST/Tax/VAT, multi-select contacts (name, email, mobile), location, brand/branch name, plan/billing cycle/tenure, auto-calculated end date, payment status, timezone, transaction/invoice info, currency, website, logo, credentials, and actions.
- **Branch Management:** Branch/resort details, manager, contact, address, plan, status.
- **Resort Subscriptions:** Plan, dates, billing cycle, amount/discount/tax/final amount, status, auto-renewal, payment gateway/reference, invoice download.
- **Settings:** Audit logs and company profile.

### Minor Spec Discrepancies Noted
- `Payment Status` in the Super Admin doc lists `Active/Inactive/Suspended` (which resembles account status), whereas the v1.0 spec separates approval status from payment status.
- Section `8` is skipped in the v1.0 spec, `Settings` is numbered `4` at the end of the Super Admin doc, and `projectzen` pincode source data is not yet in the repository.

---

## 4. Tech Stack
- **Backend:** ASP.NET Core Web API (.NET), Entity Framework Core, Microsoft SQL Server
  - **Auth:** JWT + refresh tokens
  - **Real-time:** SignalR
  - **Background jobs:** Hangfire
  - **API docs:** Swagger
- **Web Frontend:** React + TypeScript (Vite)
- **Mobile App:** React Native (booking, tickets, history)
- **Desktop POS:** .NET Windows POS application
- **Hardware:** Device SDK/gateway (RFID readers, barcode scanners, gates, printers)

### Environment Versions Checked
- `.NET SDK:` `11.0.101`
- `Node.js:` `v24.22.0`
- `npm:` `11.19.1`

---

## 5. Monorepo Core Structure

### Top-Level Layout
- `backend/` — Central ASP.NET Core Web API & SQL Server solution (`Clean Architecture`)
- `frontend/` — npm workspaces monorepo for React + TypeScript web apps (`apps/`) and shared packages (`packages/`)
- `mobile/customer-app/` — React Native customer mobile app
- `desktop/windows-pos/` — .NET Windows POS desktop app and hardware bindings
- `hardware-gateway/` — Device integrations (`Rfid`, `Barcode`, `Gates`, `Printers`)
- `database/` — SQL Server schemas, seeds, and scripts
- `docs/` — Technical blueprints (`architecture`, `database`, `api`, `hardware`)
- `infra/` — Docker and CI/CD configuration
- Root config files: `README.md`, `.gitignore`, `.editorconfig`

### Backend Clean Architecture (`backend/`)
Dependencies point inward toward the domain:

```text
ReFoss.Api  ──►  ReFoss.Application  ──►  ReFoss.Domain
    │                                          ▲
    └─────────►  ReFoss.Infrastructure  ───────┘
```

- **`ReFoss.Domain`** — Entities (`Platform`, `Resorts`, `Bookings`, `Rfid`, `Wallet`, `Food`, `Pos`, `Hardware`), enums, interfaces, and `BaseEntity` / `TenantEntity` (`ClientId` for tenant isolation).
- **`ReFoss.Application`** — Feature use cases (`Auth`, `SuperAdmin`, `Resorts`, `Bookings`, `Reception`, `Rfid`, `Wallet`, `Food`, `Pos`, `Reports`, `AuditLogs`), behaviors, exceptions, models, and interfaces.
- **`ReFoss.Infrastructure`** — EF Core SQL Server persistence/migrations/seeds, JWT identity, payment/QR/notification services, Hangfire jobs, and SignalR hubs.
- **`ReFoss.Api`** — Versioned controllers under `Controllers/V1/` (`SuperAdmin`, `ResortAdmin`, `Employee`, `Customer`, `Pos`), middleware, filters, and extensions.
- **`tests/`** — `ReFoss.UnitTests` (`Domain`, `Application`) and `ReFoss.IntegrationTests` (`Api`).

### Frontend Workspaces (`frontend/`)
- **`apps/super-admin-web/`** — Super Admin Portal (Phase 1 priority)
- **`apps/resort-admin-web/`** — Owner/Admin & Employee Portal
- **`apps/customer-web/`** — Customer Discovery & Booking Website
- **`apps/web-pos/`** — Responsive Web POS
- **`packages/`** — Shared packages (`ui`, `api-client`, `types`, `utils`)

---

## 6. What Has Been Scaffolded So Far

### Backend (`backend/`)
- Solution file: `backend/ReFoss.sln`
- Projects created and wired with Clean Architecture references:
  - `src/ReFoss.Domain/ReFoss.Domain.csproj`
  - `src/ReFoss.Application/ReFoss.Application.csproj`
  - `src/ReFoss.Infrastructure/ReFoss.Infrastructure.csproj`
  - `src/ReFoss.Api/ReFoss.Api.csproj`
  - `tests/ReFoss.UnitTests/ReFoss.UnitTests.csproj`
  - `tests/ReFoss.IntegrationTests/ReFoss.IntegrationTests.csproj`
- Starter files added:
  - `backend/src/ReFoss.Domain/Common/BaseEntity.cs` (`BaseEntity` + `TenantEntity`)
  - `backend/src/ReFoss.Api/Controllers/V1/HealthController.cs` (`GET /api/v1/health`)
- Removed unused default `Class1.cs` files.

### Frontend (`frontend/apps/super-admin-web/`)
- React 19 + TypeScript 5.7 + Vite 6 configuration (`package.json`, `index.html`, `vite.config.ts`, `tsconfig*.json`).
- Dev server configured on port `5173` with `/api` proxy to `http://localhost:5000`.
- Phase 1 Super Admin sidebar shell (`src/app/navigation.ts`, `src/app/App.tsx`) covering Dashboard, Masters, Services, Products, Client List, Branch Management, Resort Subscriptions, Reports, and Settings.
- Starter `DashboardPage.tsx` with filter bar and KPI cards.

---

## 7. Local Commands

### Backend (Restore & Build)
```powershell
dotnet restore backend/ReFoss.sln
dotnet build backend/ReFoss.sln
```

### Frontend (`super-admin-web`)
```powershell
cd frontend
npm install
npm run dev:super-admin
```

---

## 8. Development Phases & Next Steps
1. **Phase 1 – SaaS Foundation:** Client registration, subscription plans, Super Admin approval, tenant/resort/branch management, auth & permissions.
2. **Phase 2 – Customer Booking:** Customer web/app, packages, capacity calendar, online/walk-in booking, booking QR.
3. **Phase 3 – Reception & RFID:** QR scanning, guest verification, individual RFID band assignment/history, entry/exit.
4. **Phase 4 – Wallet & Food:** Guest wallets, included food entitlements, paid food orders, ledger.
5. **Phase 5 – POS & Hardware:** Web POS, Windows POS, RFID readers, barcode scanners, gates, printers.
6. **Phase 6 – Reports & Advanced:** Analytics, notifications, inventory, employee attendance, audit logs.

**Recommended next step:** Draft the Phase 1 SQL Server schema (`database/schemas/`) covering Masters, Plans, Services, Products, Clients, Branches, Subscriptions, and Audit Logs.
