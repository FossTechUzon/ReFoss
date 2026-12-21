# ReFoss — Multi-Tenant Resort Management SaaS Platform

Monorepo for **ReFoss**: a multi-tenant Resort Management SaaS platform supporting online booking, subscription management, digital QR tickets, RFID wristbands, guest wallets, food entitlements, and POS.

## Specifications
- [Resort Management Software – Finali.txt](Resort%20Management%20Software%20%E2%80%93%20Finali.txt) — Finalized System Specification v1.0
- [Superadmin-Refosf.txt](Superadmin-Refosf.txt) — Super Admin Phase 1 Menu & Fields

## Repository Layout

| Directory | Description |
| --- | --- |
| `backend/` | ASP.NET Core Web API (Clean Architecture: `Domain`, `Application`, `Infrastructure`, `Api`, `tests`) with EF Core, SQL Server, JWT, SignalR, Hangfire, and Swagger. |
| `frontend/apps/super-admin-web/` | React + TypeScript Super Admin Portal (Phase 1 priority: dashboard, masters, services, products, clients, branches, subscriptions, reports, settings). |
| `frontend/apps/resort-admin-web/` | React + TypeScript Owner/Admin & Employee Portal. |
| `frontend/apps/customer-web/` | React + TypeScript Customer Discovery & Booking Website. |
| `frontend/apps/web-pos/` | React + TypeScript Responsive Web POS. |
| `frontend/packages/` | Shared frontend packages (`ui`, `api-client`, `types`, `utils`). |
| `mobile/customer-app/` | React Native Customer Mobile App (booking, tickets, history). |
| `desktop/windows-pos/` | .NET Windows POS desktop application and hardware bindings. |
| `hardware-gateway/` | Device SDK / gateway integrations (RFID readers, barcode scanners, gates, printers). |
| `database/` | SQL Server schemas, seed scripts, and database utility scripts. |
| `docs/` | Technical blueprints (architecture, database, API, hardware specs). |
| `infra/` | Docker Compose and CI/CD configuration. |

## Development Phases
1. **Phase 1 – SaaS Foundation:** Client registration, subscription plans, Super Admin approval, tenant/resort/branch management, auth & permissions.
2. **Phase 2 – Customer Booking:** Customer web/app, packages, capacity calendar, payments, walk-in booking, booking-level QR ticket.
3. **Phase 3 – Reception & RFID:** QR scan, guest verification, individual RFID band assignment/history, entry/exit access.
4. **Phase 4 – Wallet & Food:** Guest-linked wallets, included food entitlements, paid food orders, ledger.
5. **Phase 5 – POS & Hardware:** Web POS, Windows POS, RFID readers, barcode scanners, gates, printers.
6. **Phase 6 – Reports & Advanced:** Analytics, notifications, inventory, attendance, audit logs.
