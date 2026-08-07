
# Product Requirements Document (PRD)

# Room Booking System

**Version:** 1.0.0
**Status:** Development
**Platform:** Web Application
**Frontend:** React + TypeScript
**Backend:** ASP.NET Core Web API
**Database:** PostgreSQL

---

## 1. Product Overview

Room Booking System adalah aplikasi internal perusahaan untuk mengelola pemesanan dan penggunaan ruangan secara terpusat.

Sistem menyediakan kalender ketersediaan ruangan, proses pengajuan booking, automatic collision detection, approval workflow, dashboard analytics, master data management, serta export laporan.

Tujuan utama sistem adalah menghilangkan double booking, meningkatkan keteraturan penggunaan fasilitas, dan menyediakan data penggunaan ruangan yang dapat dianalisis oleh perusahaan.

---

# 2. Problem Statement

Saat ini proses penggunaan ruangan memiliki beberapa masalah:

1. Penggunaan fasilitas tidak teratur.
2. Sering terjadi bentrok jadwal atau double booking.
3. Tidak terdapat mekanisme validasi bentrok secara otomatis.
4. Proses approval booking belum terstruktur.
5. Tidak tersedia dashboard penggunaan ruangan.
6. Data pemanfaatan ruangan sulit dianalisis.
7. Pembuatan laporan masih membutuhkan proses manual.

---

# 3. Product Goals

Sistem harus mampu:

* Menyediakan portal pemesanan ruangan internal.
* Menampilkan ketersediaan ruangan melalui kalender.
* Mencegah double booking secara otomatis.
* Menyediakan workflow approval.
* Menyediakan dashboard statistik penggunaan ruangan.
* Menyediakan filtering dan pencarian booking.
* Menyediakan laporan penggunaan ruangan.
* Menyediakan export Excel dan PDF.
* Memisahkan hak akses User dan Admin.
* Menyediakan REST API yang aman dan terdokumentasi.

---

# 4. Target Users

## 4.1 User / Pegawai

User adalah pegawai perusahaan yang membutuhkan ruangan.

### Permissions

* Login.
* Melihat kalender ruangan.
* Melihat detail booking.
* Membuat booking.
* Melihat booking milik sendiri.
* Membatalkan booking milik sendiri.
* Melihat dashboard analytics.

---

## 4.2 Admin

Admin bertanggung jawab terhadap pengelolaan sistem dan approval booking.

### Permissions

* Login.
* Melihat seluruh booking.
* Menerima pengajuan booking.
* Approve booking.
* Reject booking.
* Memberikan alasan rejection.
* Mengelola rooms.
* Mengelola departments.
* Mengelola users.
* Melihat dashboard analytics.
* Export laporan Excel.
* Export laporan PDF.

---

# 5. Roles

Sistem memiliki dua role utama:

```text
USER
ADMIN
```

Authorization harus diterapkan pada backend API.

Frontend hanya digunakan untuk mengatur visibility UI. Security tetap harus diterapkan pada backend.

---

# 6. Core Modules

Sistem terdiri dari modul:

```text
Authentication
Dashboard
Calendar
Booking
Approval
Room Management
Department Management
User Management
Reporting
```

---

# 7. Authentication

## 7.1 Login

User dapat login menggunakan email dan password.

### Endpoint

```http
POST /api/v1/auth/login
```

### Request

```json
{
  "email": "user@example.com",
  "password": "password"
}
```

### Response

```json
{
  "accessToken": "jwt-token",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "role": "User",
    "departmentId": 1
  }
}
```

---

## 7.2 Current User

```http
GET /api/v1/auth/me
```

Digunakan frontend untuk mengambil informasi user yang sedang login.

---

# 8. Dashboard

Dashboard menampilkan ringkasan penggunaan ruangan.

## 8.1 Summary Cards

Minimal menampilkan:

* Total booking bulan ini.
* Total approved booking.
* Total pending booking.
* Total rejected booking.
* Total rooms.
* Room occupancy rate.

---

## 8.2 Charts

Dashboard harus menyediakan:

### Booking Statistics

Grafik jumlah booking berdasarkan status.

```text
Approved
Pending
Rejected
Cancelled
```

### Room Occupancy

Menampilkan tingkat penggunaan setiap ruangan.

### Department Usage

Menampilkan jumlah penggunaan ruangan berdasarkan department.

---

## 8.3 Endpoint

```http
GET /api/v1/dashboard/summary
```

Contoh response:

```json
{
  "totalBookings": 120,
  "approvedBookings": 85,
  "pendingBookings": 20,
  "rejectedBookings": 10,
  "cancelledBookings": 5,
  "occupancyRate": 72.5
}
```

---

# 9. Calendar

Calendar adalah fitur utama aplikasi.

## 9.1 Requirements

Calendar harus:

* Menampilkan booking berdasarkan tanggal.
* Menampilkan status booking.
* Menampilkan waktu booking.
* Mendukung monthly view.
* Mendukung weekly view.
* Mendukung filtering berdasarkan room.
* Menampilkan detail booking.
* Menampilkan color coding.

---

## 9.2 Booking Colors

| Status    | Color  | Meaning            |
| --------- | ------ | ------------------ |
| Approved  | Green  | Booking aktif      |
| Pending   | Yellow | Menunggu approval  |
| Rejected  | Red    | Booking ditolak    |
| Cancelled | Gray   | Booking dibatalkan |

---

## 9.3 Endpoint

```http
GET /api/v1/bookings/calendar
```

Query parameter:

```text
start
end
roomId
status
```

Contoh:

```http
GET /api/v1/bookings/calendar?start=2026-08-01&end=2026-08-31&roomId=1
```

---

# 10. Booking

## 10.1 Create Booking

User dapat membuat booking baru.

### Endpoint

```http
POST /api/v1/bookings
```

### Request

```json
{
  "roomId": 1,
  "startTime": "2026-08-07T10:00:00",
  "endTime": "2026-08-07T12:00:00",
  "purpose": "Team Meeting"
}
```

---

## 10.2 Booking Validation

Backend wajib melakukan validasi:

* Room harus tersedia.
* StartTime wajib diisi.
* EndTime wajib diisi.
* EndTime harus lebih besar dari StartTime.
* User harus authenticated.
* Room harus aktif.
* Tidak boleh terjadi collision.

---

# 11. Collision Detection

Collision detection adalah business rule utama sistem.

Sistem harus menolak booking apabila terdapat booking aktif pada room yang sama dengan waktu yang overlap.

## Formula

```text
NewStartTime < ExistingEndTime
AND
NewEndTime > ExistingStartTime
```

Booking yang diperiksa:

```text
Pending
Approved
```

Booking dengan status:

```text
Rejected
Cancelled
```

tidak dianggap sebagai collision.

---

## 11.1 Example

Existing booking:

```text
Room 1
10:00 - 12:00
Approved
```

New booking:

```text
Room 1
11:00 - 13:00
```

Result:

```text
REJECT
```

Karena:

```text
11:00 < 12:00 = true
13:00 > 10:00 = true
```

---

## 11.2 Boundary Case

Existing:

```text
10:00 - 12:00
```

New:

```text
12:00 - 14:00
```

Result:

```text
ALLOW
```

Karena booking baru dimulai tepat ketika booking lama selesai.

---

# 12. Booking Status

Booking memiliki status:

```text
Pending
Approved
Rejected
Cancelled
```

### Initial State

Booking baru:

```text
Pending
```

### Approval

```text
Pending → Approved
```

### Rejection

```text
Pending → Rejected
```

### Cancellation

```text
Pending → Cancelled
```

atau:

```text
Approved → Cancelled
```

User hanya boleh membatalkan booking miliknya sendiri.

Admin dapat mengelola status sesuai authorization rules.

---

# 13. Approval Workflow

Workflow:

```text
User
 │
 │ Create Booking
 ▼
Collision Detection
 │
 ├── Conflict ──────> Reject Request
 │
 └── No Conflict
          │
          ▼
       Pending
          │
          ▼
    Admin Notification
          │
       ┌──┴───┐
       │      │
   Approve   Reject
       │      │
       ▼      ▼
   Approved  Rejected
```

---

# 14. Approve / Reject Booking

## Endpoint

```http
PUT /api/v1/bookings/{id}/status
```

### Approve

```json
{
  "status": "Approved"
}
```

### Reject

```json
{
  "status": "Rejected",
  "reason": "Room is reserved for management meeting."
}
```

Reject wajib memiliki alasan.

---

# 15. Cancel Booking

Endpoint:

```http
PUT /api/v1/bookings/{id}/cancel
```

Rules:

* User hanya dapat cancel booking miliknya.
* Admin dapat cancel booking sesuai authorization.
* Booking yang sudah Rejected tidak dapat dicancel.
* Booking Cancelled tidak dapat digunakan untuk collision detection.

---

# 16. Room Management

Admin dapat melakukan CRUD room.

## Room Fields

```text
RoomId
RoomName
Capacity
Facilities
IsActive
CreatedAt
UpdatedAt
DeletedAt
```

Contoh:

```json
{
  "name": "Meeting Room A",
  "capacity": 12,
  "facilities": [
    "Projector",
    "TV",
    "Whiteboard"
  ]
}
```

---

## API

```http
GET    /api/v1/rooms
GET    /api/v1/rooms/{id}
POST   /api/v1/rooms
PUT    /api/v1/rooms/{id}
DELETE /api/v1/rooms/{id}
```

---

# 17. Department Management

Admin dapat melakukan CRUD department.

## Fields

```text
DepartmentId
DepartmentName
CreatedAt
UpdatedAt
DeletedAt
```

## API

```http
GET    /api/v1/departments
GET    /api/v1/departments/{id}
POST   /api/v1/departments
PUT    /api/v1/departments/{id}
DELETE /api/v1/departments/{id}
```

---

# 18. User Management

Admin dapat mengelola user.

## Fields

```text
UserId
Name
Email
PasswordHash
Role
DepartmentId
IsActive
CreatedAt
UpdatedAt
DeletedAt
```

## API

```http
GET    /api/v1/users
GET    /api/v1/users/{id}
POST   /api/v1/users
PUT    /api/v1/users/{id}
DELETE /api/v1/users/{id}
```

Password tidak boleh dikembalikan melalui API response.

---

# 19. Database Design

## Departments

```text
departments
-------------
id
name
created_at
updated_at
deleted_at
```

---

## Users

```text
users
-------------
id
name
email
password_hash
role
department_id
is_active
created_at
updated_at
deleted_at
```

Relationship:

```text
departments 1 ─────── N users
```

---

## Rooms

```text
rooms
-------------
id
name
capacity
facilities
is_active
created_at
updated_at
deleted_at
```

---

## Bookings

```text
bookings
-------------
id
room_id
user_id
department_id
start_time
end_time
status
purpose
rejection_reason
created_at
updated_at
deleted_at
```

Relationships:

```text
Room        1 ─────── N Booking
User        1 ─────── N Booking
Department  1 ─────── N Booking
```

---

# 20. Backend Architecture

Backend harus menggunakan layered architecture.

```text
RoomBooking.Api
│
├── Controllers
│
├── Application
│   ├── DTOs
│   ├── Interfaces
│   ├── Services
│   └── Validators
│
├── Domain
│   ├── Entities
│   ├── Enums
│   └── Exceptions
│
├── Infrastructure
│   ├── Persistence
│   ├── Repositories
│   └── Services
│
├── Middleware
│
└── Extensions
```

Business logic tidak boleh ditempatkan langsung di Controller.

---

# 21. Frontend Architecture

Frontend menggunakan feature-based architecture.

```text
src/
├── components/
│   ├── common/
│   └── ui/
│
├── features/
│   ├── auth/
│   ├── dashboard/
│   ├── bookings/
│   ├── calendar/
│   ├── rooms/
│   ├── users/
│   └── departments/
│
├── layouts/
├── pages/
├── routes/
├── hooks/
├── services/
├── lib/
├── types/
├── utils/
│
├── App.tsx
└── main.tsx
```

---

# 22. Frontend Technology

Required:

```text
React
TypeScript
Vite
Tailwind CSS
React Router
TanStack Query
Axios
React Hook Form
Zod
FullCalendar
Recharts
Lucide React
```

---

# 23. Backend Technology

Required:

```text
ASP.NET Core Web API
C#
Entity Framework Core
PostgreSQL
JWT Authentication
FluentValidation
Swagger / OpenAPI
Serilog
```

---

# 24. Reporting

Sistem menyediakan laporan penggunaan ruangan.

## Excel

Endpoint:

```http
GET /api/v1/reports/export/excel
```

Format:

```text
Room
Department
User
Date
Start Time
End Time
Status
Purpose
```

---

## PDF

Endpoint:

```http
GET /api/v1/reports/export/pdf
```

PDF minimal memiliki:

* Report title.
* Reporting period.
* Generated date.
* Room.
* Department.
* User.
* Booking date.
* Start time.
* End time.
* Status.

---

# 25. API Response Standard

API menggunakan response structure yang konsisten.

### Success

```json
{
  "success": true,
  "data": {},
  "message": "Success"
}
```

### Error

```json
{
  "success": false,
  "message": "Room is already booked.",
  "errors": []
}
```

HTTP status code harus digunakan dengan benar.

```text
200 OK
201 Created
400 Bad Request
401 Unauthorized
403 Forbidden
404 Not Found
409 Conflict
422 Unprocessable Entity
500 Internal Server Error
```

Collision menggunakan:

```text
409 Conflict
```

---

# 26. Security Requirements

Sistem harus:

* Menggunakan JWT authentication.
* Menggunakan role-based authorization.
* Password disimpan menggunakan secure hashing.
* Tidak pernah mengembalikan password.
* Validasi request di backend.
* Validasi ownership untuk user.
* Melindungi admin endpoints.
* Menggunakan HTTPS pada production.
* Tidak menyimpan secret di source code.
* Menggunakan environment variables untuk configuration.

---

# 27. Performance Requirements

Collision detection ditargetkan:

```text
< 200 ms
```

Database index minimal:

```text
bookings.room_id
bookings.start_time
bookings.end_time
bookings.status
```

Query calendar harus mendukung filtering berdasarkan:

```text
date range
room
status
department
```

---

# 28. Responsive Requirements

Frontend harus responsive pada:

```text
Mobile
Tablet
Desktop
```

Prioritas:

```text
Desktop
Tablet
Mobile
```

Calendar dan dashboard harus tetap usable pada layar kecil.

---

# 29. Error Handling

Frontend harus menampilkan error yang understandable.

Contoh:

```text
Room sudah digunakan pada waktu tersebut.
Silakan pilih waktu atau ruangan lain.
```

Jangan menampilkan raw exception dari backend kepada user.

Backend harus mencatat detail exception melalui logging.

---

# 30. Loading State

Frontend harus memiliki loading state untuk:

* Login.
* Calendar.
* Dashboard.
* Booking submission.
* Approval.
* Rejection.
* Room CRUD.
* User CRUD.
* Department CRUD.
* Report generation.

Gunakan skeleton/spinner yang sesuai.

---

# 31. Empty State

Contoh:

```text
Belum ada booking
```

Calendar:

```text
Tidak ada booking pada periode ini.
```

Room:

```text
Belum ada ruangan.
```

---

# 32. Testing Requirements

## Frontend

Gunakan:

```text
Vitest
React Testing Library
```

Test minimal:

```text
Login form
Booking form
Booking validation
Calendar rendering
Dashboard rendering
Role-based UI
Cancel booking
Approval UI
```

---

## Backend

Gunakan:

```text
xUnit
FluentAssertions
```

Test minimal:

```text
Create booking
Collision detection
Approve booking
Reject booking
Cancel booking
Authorization
Validation
```

---

# 33. Critical Test Cases

## Collision Detection

### Case 1

```text
Existing: 10:00 - 12:00
New:      11:00 - 13:00

Expected: Conflict
```

### Case 2

```text
Existing: 10:00 - 12:00
New:      09:00 - 11:00

Expected: Conflict
```

### Case 3

```text
Existing: 10:00 - 12:00
New:      12:00 - 14:00

Expected: Allowed
```

### Case 4

```text
Existing: 10:00 - 12:00
New:      09:00 - 13:00

Expected: Conflict
```

### Case 5

```text
Existing: 10:00 - 12:00
New:      10:00 - 12:00

Expected: Conflict
```

### Case 6

```text
Existing: 10:00 - 12:00
Status: Rejected

New: 10:00 - 12:00

Expected: Allowed
```

---

# 34. API Endpoints

## Authentication

```http
POST /api/v1/auth/login
GET  /api/v1/auth/me
```

## Dashboard

```http
GET /api/v1/dashboard/summary
```

## Calendar

```http
GET /api/v1/bookings/calendar
```

## Bookings

```http
GET  /api/v1/bookings
GET  /api/v1/bookings/{id}
POST /api/v1/bookings
PUT  /api/v1/bookings/{id}/status
PUT  /api/v1/bookings/{id}/cancel
```

## Rooms

```http
GET    /api/v1/rooms
GET    /api/v1/rooms/{id}
POST   /api/v1/rooms
PUT    /api/v1/rooms/{id}
DELETE /api/v1/rooms/{id}
```

## Users

```http
GET    /api/v1/users
GET    /api/v1/users/{id}
POST   /api/v1/users
PUT    /api/v1/users/{id}
DELETE /api/v1/users/{id}
```

## Departments

```http
GET    /api/v1/departments
GET    /api/v1/departments/{id}
POST   /api/v1/departments
PUT    /api/v1/departments/{id}
DELETE /api/v1/departments/{id}
```

## Reports

```http
GET /api/v1/reports/export/excel
GET /api/v1/reports/export/pdf
```

---

# 35. Frontend Pages

## Public

```text
/login
```

## User

```text
/dashboard
/calendar
/bookings
/bookings/create
/bookings/:id
```

## Admin

```text
/admin/bookings
/admin/rooms
/admin/users
/admin/departments
/admin/reports
```

---

# 36. Navigation

User:

```text
Dashboard
Calendar
My Bookings
```

Admin:

```text
Dashboard
Calendar
Bookings
Rooms
Users
Departments
Reports
```

---

# 37. Project Structure

Repository:

```text
room-booking/
│
├── frontend/
│
├── backend/
│   └── RoomBooking.Api/
│
├── tests/
│
├── docs/
│
├── docker-compose.yml
├── README.md
├── .gitignore
└── PRD.md
```

---

# 38. Environment Variables

## Frontend

```env
VITE_API_URL=http://localhost:5000/api/v1
```

## Backend

```env
ConnectionStrings__DefaultConnection=
Jwt__Secret=
Jwt__Issuer=
Jwt__Audience=
```

Secrets tidak boleh di-commit ke Git.

---

# 39. Docker Requirements

Development environment harus dapat dijalankan menggunakan Docker Compose.

Minimal services:

```text
frontend
backend
postgres
```

Development database:

```text
PostgreSQL
```

---

# 40. Seed Data

Development environment harus memiliki seed data.

## Admin

```text
Email: admin@example.com
Role: Admin
```

## Users

Minimal:

```text
user1@example.com
user2@example.com
```

## Departments

Minimal:

```text
IT
HR
Finance
GA
```

## Rooms

Minimal:

```text
Meeting Room A
Meeting Room B
Training Room
Board Room
```

---

# 41. Development Phases

## Phase 1 — Project Setup

* Setup React + TypeScript.
* Setup ASP.NET Core.
* Setup PostgreSQL.
* Setup Docker.
* Setup Git.
* Setup environment variables.

## Phase 2 — Database

* Create entities.
* Create EF Core configurations.
* Create migration.
* Create seed data.

## Phase 3 — Authentication

* Login.
* JWT.
* Current user.
* Role authorization.

## Phase 4 — Master Data

* Rooms.
* Departments.
* Users.

## Phase 5 — Booking

* Create booking.
* Calendar.
* Collision detection.
* Booking detail.
* Cancel booking.

## Phase 6 — Approval

* Admin booking list.
* Approve.
* Reject.
* Rejection reason.

## Phase 7 — Dashboard

* Summary cards.
* Room occupancy.
* Department statistics.
* Booking statistics.

## Phase 8 — Reporting

* Excel export.
* PDF export.

## Phase 9 — Testing

* Unit testing.
* Integration testing.
* Critical business rule testing.

## Phase 10 — Deployment

* Docker.
* CI/CD.
* Production configuration.

---

# 42. Definition of Done

Feature dianggap selesai apabila:

* Backend API sudah tersedia.
* Authorization sudah diterapkan.
* Validation sudah diterapkan.
* Frontend UI sudah tersedia.
* Loading state tersedia.
* Error handling tersedia.
* Unit test untuk business logic tersedia.
* API terdokumentasi melalui Swagger.
* Tidak ada hardcoded secret.
* Code dapat dijalankan melalui dokumentasi README.

---

# 43. Priority

## P0 — Critical

```text
Authentication
Authorization
Room Management
Booking
Collision Detection
Approval
Calendar
```

## P1 — Important

```text
Dashboard
Department Management
User Management
Cancel Booking
```

## P2 — Enhancement

```text
Excel Export
PDF Export
Advanced Analytics
Notification
```

---

# 44. OpenCode Implementation Rules

OpenCode harus mengikuti aturan berikut:

1. Jangan mengimplementasikan seluruh sistem sekaligus.
2. Implementasikan berdasarkan phase.
3. Setelah setiap feature selesai, lakukan test.
4. Jangan memindahkan business logic ke frontend.
5. Collision detection wajib dilakukan di backend.
6. Jangan mempercayai role dari frontend.
7. Semua admin authorization harus divalidasi backend.
8. Gunakan DTO untuk request/response API.
9. Jangan expose entity database secara langsung sebagai API response.
10. Gunakan async/await untuk operasi I/O.
11. Gunakan dependency injection.
12. Gunakan EF Core untuk database access.
13. Gunakan migration untuk perubahan schema.
14. Jangan commit secret.
15. Gunakan consistent API response.
16. Gunakan HTTP status code yang sesuai.
17. Buat unit test untuk business-critical logic.
18. Hindari over-engineering.
19. Jangan menambahkan dependency tanpa alasan yang jelas.
20. Pastikan project tetap dapat dijalankan setelah setiap perubahan.

---

# 45. Acceptance Criteria

Project dianggap berhasil apabila:

### Authentication

* [ ] User dapat login.
* [ ] JWT berhasil dibuat.
* [ ] Protected API menolak request tanpa token.
* [ ] Admin endpoint tidak dapat diakses User.

### Booking

* [ ] User dapat membuat booking.
* [ ] Booking baru memiliki status Pending.
* [ ] Collision detection berjalan di backend.
* [ ] Double booking tidak dapat dibuat.
* [ ] Pending dan Approved dianggap sebagai occupied slot.
* [ ] Rejected dan Cancelled tidak dianggap occupied.
* [ ] User dapat membatalkan booking miliknya.

### Approval

* [ ] Admin dapat melihat pending booking.
* [ ] Admin dapat approve booking.
* [ ] Admin dapat reject booking.
* [ ] Reject membutuhkan reason.
* [ ] Approved booking mengunci slot.

### Calendar

* [ ] Calendar menampilkan booking.
* [ ] Status menggunakan warna berbeda.
* [ ] Calendar dapat difilter berdasarkan room.
* [ ] User dapat melihat detail booking.

### Dashboard

* [ ] Summary statistics tampil.
* [ ] Booking statistics tampil.
* [ ] Room occupancy tampil.
* [ ] Department usage tampil.

### Reporting

* [ ] Excel dapat di-download.
* [ ] PDF dapat di-download.
* [ ] Data report sesuai database.

### Security

* [ ] JWT authentication.
* [ ] Role-based authorization.
* [ ] Password tidak pernah dikembalikan.
* [ ] Secret menggunakan environment variable.

### Quality

* [ ] Backend unit tests pass.
* [ ] Frontend tests pass.
* [ ] Build frontend berhasil.
* [ ] Build backend berhasil.
* [ ] Swagger tersedia.
* [ ] README tersedia.
* [ ] Docker Compose dapat menjalankan environment.

---

# 46. Final Architecture

```text
                    ┌─────────────────────┐
                    │       Browser       │
                    │ React + TypeScript  │
                    └──────────┬──────────┘
                               │
                          HTTPS / REST
                               │
                               ▼
                    ┌─────────────────────┐
                    │    ASP.NET Core     │
                    │      Web API        │
                    ├─────────────────────┤
                    │ Authentication      │
                    │ Authorization       │
                    │ Validation          │
                    │ Booking Service     │
                    │ Collision Detection │
                    │ Approval            │
                    │ Reporting           │
                    └──────────┬──────────┘
                               │
                         Entity Framework
                               │
                               ▼
                    ┌─────────────────────┐
                    │     PostgreSQL      │
                    └─────────────────────┘
```

---

# 47. Success Metrics

Sistem dianggap berhasil apabila:

1. Tidak terjadi double booking melalui API.
2. Proses pengajuan booking dapat dilakukan tanpa proses manual.
3. Admin dapat melakukan approval/rejection.
4. User dapat melihat ketersediaan ruangan secara real-time setelah refresh/refetch.
5. Dashboard dapat menampilkan statistik penggunaan.
6. Laporan dapat diekspor.
7. API memiliki authentication dan authorization.
8. Automated tests untuk business-critical logic berhasil dijalankan.
9. Aplikasi dapat dijalankan menggunakan dokumentasi yang tersedia.
10. Source code dapat direview dan dijalankan oleh evaluator.

---

# 48. Implementation Principle

Prioritas utama project:

```text
Correctness
    ↓
Security
    ↓
Business Logic
    ↓
User Experience
    ↓
Performance
    ↓
Maintainability
```

**Collision Detection, Authorization, dan Approval Workflow merupakan business-critical functionality dan harus mendapatkan prioritas testing tertinggi.**
