# Room Booking System

Sistem pemesanan ruangan internal perusahaan — mencegah **double booking** dengan automatic collision detection, approval workflow, dashboard analytics, dan laporan yang dapat diekspor.

## Tech Stack

| Layer     | Teknologi |
|-----------|-----------|
| Frontend  | React 19, TypeScript, Vite, Tailwind CSS v4, React Router, TanStack Query, Axios, React Hook Form, Zod, FullCalendar, Recharts, Lucide React |
| Backend   | ASP.NET Core Web API (.NET 10), Entity Framework Core, FluentValidation, JWT, Serilog, Swagger/OpenAPI, EPPlus (Excel), QuestPDF (PDF) |
| Database  | PostgreSQL 16 |
| Infra     | Docker Compose |

## Project Structure

```text
room-booking-system/
├── frontend/                 # React + TypeScript + Vite
│   └── src/
│       ├── components/       # common/ + ui/ (design system)
│       ├── features/         # auth, dashboard, bookings, calendar, rooms, users, departments
│       ├── layouts/          # AuthenticatedLayout, PublicLayout
│       ├── pages/            # routed pages
│       ├── routes/           # route guards (RequireAuth, RequireAdmin)
│       ├── services/         # axios API layer
│       └── hooks/ types/ utils/ lib/
├── backend/
│   ├── RoomBooking.Api/      # ASP.NET Core Web API (layered architecture)
│   │   ├── Controllers/
│   │   ├── Application/      # DTOs, Interfaces, Services, Validators
│   │   ├── Domain/           # Entities, Enums, Exceptions
│   │   ├── Infrastructure/   # Persistence, Repositories, Services
│   │   ├── Middleware/       # error handling
│   │   └── Extensions/
│   └── RoomBooking.Tests/    # xUnit + FluentAssertions
├── docs/
├── docker-compose.yml
└── README.md
```

## Quick Start (Docker Compose)

```bash
cp .env.example .env      # optional
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000
- Swagger: http://localhost:5000/swagger
- PostgreSQL: localhost:5432 (roombooking / roombooking_dev_password)

Migrations dijalankan otomatis saat backend start (Development).

## Seed Data

| Email             | Password  | Role  |
|-------------------|-----------|-------|
| admin@example.com | Admin123! | Admin |
| user1@example.com | User123!  | User  |
| user2@example.com | User123!  | User  |

Departments: IT, HR, Finance, GA. Rooms: Meeting Room A, Meeting Room B, Training Room, Board Room.

## Local Development (tanpa Docker Compose)

### 1. Database (PostgreSQL via Docker)

```bash
docker run -d --name roombooking-postgres \
  -e POSTGRES_USER=roombooking -e POSTGRES_PASSWORD=roombooking_dev_password \
  -e POSTGRES_DB=roombooking -p 5432:5432 postgres:16-alpine
```

### 2. Backend

```bash
cd backend
dotnet tool restore
dotnet ef database update --project RoomBooking.Api
cd RoomBooking.Api
dotnet run            # http://localhost:5000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev           # http://localhost:5173
```

Konfigurasi environment: salin `.env.example` ke `.env` (frontend membaca `VITE_API_URL`; backend membaca `ConnectionStrings__DefaultConnection`, `Jwt__*`, `Cors__AllowedOrigins`).

## Environment Variables

```env
# Backend
ConnectionStrings__DefaultConnection=Host=localhost;Port=5432;Database=roombooking;Username=roombooking;Password=...
Jwt__Secret=...                  # minimal 32 karakter
Jwt__Issuer=RoomBookingApi
Jwt__Audience=RoomBookingFrontend
Jwt__ExpirationMinutes=480
Cors__AllowedOrigins=http://localhost:5173

# Frontend
VITE_API_URL=http://localhost:5000/api/v1
```

**Secrets tidak pernah di-commit.** Gunakan environment variable di luar source code.

## API Overview

| Method | Endpoint | Akses |
|--------|----------|-------|
| POST | /api/v1/auth/login | Public |
| GET | /api/v1/auth/me | Authenticated |
| GET | /api/v1/dashboard/summary | Authenticated |
| GET | /api/v1/bookings/calendar | Authenticated |
| GET/POST | /api/v1/bookings | Authenticated |
| GET | /api/v1/bookings/{id} | Owner/Admin |
| PUT | /api/v1/bookings/{id}/status | Admin |
| PUT | /api/v1/bookings/{id}/cancel | Owner/Admin |
| GET/POST/PUT/DELETE | /api/v1/rooms | Read: all, Write: Admin |
| GET/POST/PUT/DELETE | /api/v1/departments | Read: all, Write: Admin |
| GET/POST/PUT/DELETE | /api/v1/users | Admin |
| GET | /api/v1/reports/export/excel | Admin |
| GET | /api/v1/reports/export/pdf | Admin |

Semua response mengikuti envelope: `{ "success": true, "data": ..., "message": "...", "errors": [...] }`. Collision → `409 Conflict`.

## Business Rules (Critical)

- **Collision Detection** (backend, wajib): `NewStartTime < ExistingEndTime AND NewEndTime > ExistingStartTime` untuk status **Pending** dan **Approved**. Rejected/Cancelled tidak dianggap bentrok. Batas waktu yang bersentuhan (12:00–14:00 vs 10:00–12:00) **diizinkan**.
- **Booking baru** selalu berstatus **Pending**.
- **Approve/Reject** hanya oleh Admin; Reject wajib menyertakan alasan.
- **Cancel** hanya oleh pemilik booking (Admin juga bisa); status Rejected tidak bisa di-cancel.
- Authorization divalidasi di **backend** (JWT + role-based), frontend hanya mengatur visibility UI.

## Testing

```bash
# Backend (xUnit + FluentAssertions) — mencakup 6 critical collision test cases
cd backend && dotnet test

# Frontend (Vitest + React Testing Library)
cd frontend && npm run test
```

## Fitur Utama

- 🔐 Login JWT dengan role-based access (User / Admin)
- 📅 Kalender bulanan/mingguan dengan color coding status & filter ruangan
- 📝 Pengajuan booking + deteksi bentrok otomatis
- ✅ Approval workflow (approve/reject + alasan)
- 📊 Dashboard analytics (summary cards, booking stats, room occupancy, department usage)
- 🏢 Master data: Rooms, Departments, Users
- 📄 Export laporan Excel (.xlsx) & PDF
- 📱 Responsive (desktop, tablet, mobile)
