import { Navigate } from 'react-router-dom'
import useAuth from '../context/useAuth.js'

function ProtectedRoute({ children, allowedRole, redirectTo = '/book' }) {
  const { token, role } = useAuth()

  if (!token) {
    return <Navigate to="/" replace />
  }
  if (allowedRole && role !== allowedRole) {
    return <Navigate to={redirectTo} replace />
  }

  return children
}

export default ProtectedRoute
