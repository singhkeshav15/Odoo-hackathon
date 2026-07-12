import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import type { ReactNode } from 'react'
import type { Database } from '@/lib/database.types'

type EmployeeRole = Database['public']['Tables']['employees']['Row']['role']

interface ProtectedRouteProps {
  children: ReactNode
  allowedRoles?: EmployeeRole[]
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, employee, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center" style={{ background: 'hsl(var(--background))' }}>
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 rounded-full border-2 border-t-transparent animate-spin"
            style={{ borderColor: 'hsl(var(--primary))' }} />
          <p style={{ color: 'hsl(var(--text-muted))' }} className="text-sm">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user || !employee) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (allowedRoles && !allowedRoles.includes(employee.role)) {
    return <Navigate to="/dashboard" replace />
  }

  return <>{children}</>
}

/** Redirect already-logged-in users away from auth pages */
export function GuestRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center" style={{ background: 'hsl(var(--background))' }}>
        <div className="h-10 w-10 rounded-full border-2 border-t-transparent animate-spin"
          style={{ borderColor: 'hsl(var(--primary))' }} />
      </div>
    )
  }

  if (user) return <Navigate to="/dashboard" replace />
  return <>{children}</>
}
