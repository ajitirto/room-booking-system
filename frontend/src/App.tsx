import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './features/auth/AuthContext'
import { RequireAdmin, RequireAuth, RequireGuest } from './routes/guards'
import { AuthenticatedLayout } from './layouts/AuthenticatedLayout'
import { LoginPage } from './features/auth/LoginPage'
import { DashboardPage } from './features/dashboard/DashboardPage'
import { CalendarPage } from './features/calendar/CalendarPage'
import { BookingsPage } from './features/bookings/BookingsPage'
import { ApprovalsPage } from './features/admin/ApprovalsPage'
import { RoomsPage } from './features/admin/RoomsPage'
import { UsersPage } from './features/admin/UsersPage'
import { DepartmentsPage } from './features/admin/DepartmentsPage'
import { ReportsPage } from './features/admin/ReportsPage'

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<RequireGuest />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>

        <Route element={<RequireAuth />}>
          <Route element={<AuthenticatedLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/kalender" element={<CalendarPage />} />
            <Route path="/booking" element={<BookingsPage />} />

            <Route element={<RequireAdmin />}>
              <Route path="/admin/approvals" element={<ApprovalsPage />} />
              <Route path="/admin/ruangan" element={<RoomsPage />} />
              <Route path="/admin/users" element={<UsersPage />} />
              <Route path="/admin/departemen" element={<DepartmentsPage />} />
              <Route path="/admin/laporan" element={<ReportsPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  )
}
