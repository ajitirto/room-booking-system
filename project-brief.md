# Room Booking System - Project Plan

##  Mengapa Kita Membangun Sistem Ini?

### BEFORE - Masalah Bisnis

- Penggunaan fasilitas yang tidak teratur.
- Sering terjadi bentrok jadwal (**double booking**).
- Tidak tersedia data pemanfaatan ruangan untuk analisis.

### AFTER - Tujuan Utama

Membangun portal pemesanan ruangan internal yang:

- Seamless dan mudah digunakan.
- Memiliki **Automatic Collision Detection** untuk mencegah bentrok jadwal.
- Menyediakan **Dashboard Analytics** lintas departemen.
- Menampilkan grafik statistik penggunaan ruangan.

---

# 👥 Pengguna Sistem

## User / Pegawai

### Hak Akses

- Melihat kalender ketersediaan ruangan (Monthly Calendar View)
- Mengajukan booking ruangan
- Membatalkan booking milik sendiri
- Melihat statistik penggunaan pada Dashboard

---

## Admin / Pengelola

### Hak Akses

- Menerima notifikasi booking
- Approve / Reject pengajuan
- Mengelola Master Data
  - Ruangan
  - Departemen
  - User
- Mengekspor laporan penggunaan ruangan
  - Excel
  - PDF

---

# 📦 Modul Inti Aplikasi

## 1. Interactive Dashboard

Fitur:

- Ringkasan statistik bulanan
- Grafik okupansi ruangan
- Daftar status ruangan secara realtime

---

## 2. Smart Calendar

Fitur:

- Kalender interaktif
- Color coding berdasarkan status booking
- Filter pencarian
- Modal detail booking

---

## 3. Booking Engine

Fitur:

- Form pengajuan booking
- Validasi otomatis Collision Detection
- Workflow Approval

---

## 4. Master Data & Reporting

Fitur:

- CRUD Master Data
- Rekap penggunaan ruangan
- Export PDF
- Export Excel

---

# 📅 Logika Kalender

## Status Booking

| Warna | Status | Keterangan |
|--------|--------|------------|
| 🟢 Hijau | Approved | Booking telah disetujui dan slot terkunci |
| 🟡 Kuning | Pending | Menunggu persetujuan admin, slot diblokir sementara |
| 🔴 Merah | Rejected / Cancelled | Booking ditolak atau dibatalkan sehingga slot tersedia kembali |

---

# 🔄 Workflow Booking

```text
User Mengajukan Booking
            │
            ▼
   Validasi Collision
            │
     ┌──────┴──────┐
     │             │
 Bentrok        Tidak Bentrok
     │             │
     ▼             ▼
 Ditolak       Status = Pending
                    │
                    ▼
           Notifikasi ke Admin
                    │
            ┌───────┴────────┐
            │                │
         Approve          Reject
            │                │
            ▼                ▼
 Booking Aktif      Input Alasan Penolakan
 Slot Terkunci      Slot Dirilis
```

---

# ⚠ Collision Detection

## Contoh Kasus

Booking yang sudah ada

```
10:00 -------------------- 12:00
        APPROVED
```

User mencoba booking

```
11:00 -------------------- 13:00
        NEW BOOKING
```

Overlap terjadi pada

```
11:00 -------------------- 12:00
```

### Aturan Sistem

Backend **wajib menolak** apabila:

```
StartTime Baru < EndTime Lama
AND
EndTime Baru > StartTime Lama
```

Status yang harus dicek:

- Approved
- Pending

---

# 🗄 Database Relasional

## Departments

| Field | Keterangan |
|--------|------------|
| DepartmentId | PK |
| DepartmentName | Nama Departemen |

---

## Users

| Field | Keterangan |
|--------|------------|
| UserId | PK |
| Role | User / Admin |
| Email | Email |
| DepartmentId | FK |

---

## Rooms

| Field | Keterangan |
|--------|------------|
| RoomId | PK |
| Capacity | Kapasitas |
| Facilities | Fasilitas |

---

## Bookings

| Field | Keterangan |
|--------|------------|
| BookingId | PK |
| StartTime | Waktu Mulai |
| EndTime | Waktu Selesai |
| Status | Pending / Approved / Rejected |
| RoomId | FK |
| UserId | FK |
| DepartmentId | FK |

> **Catatan:** Field audit seperti `CreatedAt`, `UpdatedAt`, dan `DeletedAt` tidak ditampilkan.

---

# 🏗 Arsitektur Sistem

```text
┌───────────────────────────────┐
│         Frontend Layer        │
│ React / Blazor / Angular dll  │
└───────────────┬───────────────┘
                │ HTTP REST API
                ▼
┌───────────────────────────────┐
│      Backend API (.NET)       │
│                               │
│ • Authentication              │
│ • Authorization               │
│ • Booking Logic               │
│ • Collision Detection         │
│ • Validation                  │
│ • Reporting                   │
└───────────────┬───────────────┘
                │
                ▼
┌───────────────────────────────┐
│      Relational Database      │
│ SQL Server / PostgreSQL /     │
│ MySQL / MariaDB               │
└───────────────────────────────┘
```

---

# 🌐 REST API

## Dashboard

```
GET /api/v1/dashboard/summary
```

Mengambil ringkasan statistik dashboard.

---

## Calendar

```
GET /api/v1/bookings/calendar
```

Mengambil seluruh jadwal booking bulanan.

---

## Booking

```
POST /api/v1/bookings
```

Mengajukan booking baru beserta validasi bentrok.

---

## Approval

```
PUT /api/v1/bookings/{id}/status
```

Approve atau Reject booking.

---

## Reporting

```
GET /api/v1/reports/export/excel
```

Mengunduh laporan penggunaan ruangan dalam format Excel.

---

## Master Room

```
GET /api/v1/rooms
```

Mengambil data master ruangan.

---

# ✅ Non Functional Requirement (NFR)

## 1. Security

- Authentication
- Role Based Authorization
- Pemisahan akses User dan Admin
- Validasi pada level API

---

## 2. Performance

Target Collision Detection:

- < **200 ms**

Index yang disarankan:

- RoomId
- StartTime
- EndTime
- Status

---

## 3. Compatibility

Aplikasi harus:

- Responsive
- Mobile Friendly
- Desktop Friendly

---

# 🛠 Teknologi

Bebas menggunakan teknologi dalam ekosistem .NET.

Contoh:

### Frontend

- React
- Blazor
- Angular

### Backend

- ASP.NET Core Web API

### ORM

- Entity Framework Core
- Dapper

### Database

- SQL Server
- PostgreSQL
- MySQL
- MariaDB

---

# 📤 Pengumpulan

- Source code diunggah ke GitHub pribadi.
- Repository dibuat **Public** selama proses penilaian.
- Pengumpulan mengikuti batas waktu dari panitia rekrutmen (HRD).

---

# 🎯 Tujuan Akhir

Membangun sistem **Room Booking** yang:

- Menghilangkan double booking.
- Mempermudah proses reservasi ruangan.
- Memiliki workflow approval yang jelas.
- Menyediakan dashboard analitik penggunaan ruangan.
- Mendukung pelaporan dan ekspor data.
- Aman, cepat, dan mudah digunakan.
