import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import Spinner from './Spinner'

/** Sends signed-out users to /login and new users to /onboarding. */
export default function RequireAuth() {
  const { user } = useAuth()
  const location = useLocation()

  if (user === undefined) return <Spinner />
  if (user === null) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (!user.profileComplete && location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />
  }
  return <Outlet />
}

/** For /login and /register: signed-in users go straight to the app. */
export function GuestOnly() {
  const { user } = useAuth()
  if (user === undefined) return <Spinner />
  if (user) return <Navigate to="/" replace />
  return <Outlet />
}
