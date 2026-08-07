import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../features/auth/AuthContext'
import { PageLoader } from '../components/ui/Spinner'

export function RequireAuth() {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) return <PageLoader />
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }
  return <Outlet />
}

export function RequireAdmin() {
  const { isAdmin, isLoading } = useAuth()

  if (isLoading) return <PageLoader />
  if (!isAdmin) return <Navigate to="/" replace />
  return <Outlet />
}

export function RequireGuest() {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) return <PageLoader />
  if (isAuthenticated) return <Navigate to="/" replace />
  return <Outlet />
}
