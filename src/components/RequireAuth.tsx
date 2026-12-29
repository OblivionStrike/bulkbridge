import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/** Wraps routes that show or change one shop's own data. */
export function RequireAuth() {
  const { signedIn } = useAuth()
  const { pathname, search } = useLocation()
  return signedIn ? <Outlet /> : <Navigate to="/login" replace state={{ from: pathname + search }} />
}
