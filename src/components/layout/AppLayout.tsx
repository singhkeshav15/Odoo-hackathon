import { useAuth } from '@/contexts/AuthContext'
import { Layers, LayoutDashboard, Package, Users, Calendar, Wrench, ClipboardCheck, Activity, LogOut, ChevronRight, Settings } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { cn, getInitials, ROLE_LABELS } from '@/lib/utils'
import type { ReactNode } from 'react'

interface NavItem {
  label: string
  href: string
  icon: typeof LayoutDashboard
  roles?: Array<'employee' | 'dept_head' | 'asset_manager' | 'admin'>
}

const NAV: NavItem[] = [
  { label: 'Dashboard',     href: '/dashboard',     icon: LayoutDashboard },
  { label: 'Assets',        href: '/assets',        icon: Package,       roles: ['asset_manager', 'admin'] },
  { label: 'My Assets',     href: '/my-assets',     icon: Package,       roles: ['employee', 'dept_head'] },
  { label: 'Allocations',   href: '/allocations',   icon: ChevronRight,  roles: ['asset_manager', 'admin'] },
  { label: 'Bookings',      href: '/bookings',      icon: Calendar },
  { label: 'Transfers',     href: '/transfers',     icon: ChevronRight },
  { label: 'Maintenance',   href: '/maintenance',   icon: Wrench },
  { label: 'Audit',         href: '/audit',         icon: ClipboardCheck, roles: ['asset_manager', 'admin'] },
  { label: 'Employees',     href: '/employees',     icon: Users,          roles: ['admin', 'asset_manager'] },
  { label: 'Activity',      href: '/activity',      icon: Activity,       roles: ['admin', 'asset_manager'] },
  { label: 'Org Setup',     href: '/org-setup',     icon: Settings,       roles: ['admin'] },
]

export default function AppLayout({ children }: { children: ReactNode }) {
  const { employee, signOut } = useAuth()
  const location = useLocation()

  const visibleNav = NAV.filter(
    (item) => !item.roles || (employee && item.roles.includes(employee.role))
  )

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'hsl(var(--background))' }}>
      {/* Sidebar */}
      <aside className="flex w-60 flex-col shrink-0 border-r"
        style={{ background: 'hsl(var(--surface))', borderColor: 'hsl(var(--border-subtle))' }}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 border-b"
          style={{ borderColor: 'hsl(var(--border-subtle))' }}>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-brand">
            <Layers className="h-4 w-4 text-white" />
          </div>
          <span className="font-bold" style={{ color: 'hsl(var(--text-primary))' }}>AssetFlow</span>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
          {visibleNav.map((item) => {
            const active = location.pathname.startsWith(item.href)
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150',
                  active
                    ? 'text-white'
                    : 'hover:bg-white/5'
                )}
                style={active ? {
                  background: 'hsl(var(--primary) / 0.15)',
                  color: 'hsl(var(--primary))',
                  boxShadow: 'inset 2px 0 0 hsl(var(--primary))',
                } : {
                  color: 'hsl(var(--text-secondary))',
                }}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* User panel */}
        <div className="px-3 py-4 border-t" style={{ borderColor: 'hsl(var(--border-subtle))' }}>
          <div className="flex items-center gap-3 rounded-lg px-3 py-2.5"
            style={{ background: 'hsl(var(--surface-2))' }}>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white gradient-brand">
              {employee ? getInitials(employee.name) : '?'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate" style={{ color: 'hsl(var(--text-primary))' }}>
                {employee?.name ?? 'Loading…'}
              </p>
              <p className="text-xs truncate" style={{ color: 'hsl(var(--text-muted))' }}>
                {employee ? ROLE_LABELS[employee.role] : ''}
              </p>
            </div>
            <button
              onClick={signOut}
              title="Sign out"
              className="rounded p-1 transition-colors"
              style={{ color: 'hsl(var(--text-muted))' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = 'hsl(var(--danger))')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'hsl(var(--text-muted))')}
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}
