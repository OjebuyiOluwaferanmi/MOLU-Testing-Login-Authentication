import { Navigate } from 'react-router-dom'
import type { ReactNode } from 'react'
interface ProtectedRouteProps {
  children: ReactNode
  requiredRole?: 'admin' | 'user'
}

function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const token = localStorage.getItem('accessToken')
  const userStr = localStorage.getItem('user')

  if (!token || !userStr) {
    return <Navigate to="/login" replace />
  }

  if (requiredRole) {
    const user = JSON.parse(userStr)
    if (user.role !== requiredRole) {
      return <Navigate to="/login" replace />
    }
  }

  return <>{children}</>
}

export default ProtectedRoute