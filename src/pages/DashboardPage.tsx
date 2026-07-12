import { useAuth } from '@/contexts/AuthContext'
import { ROLE_LABELS, getInitials } from '@/lib/utils'
import { Package, Users, Calendar, Wrench, ClipboardCheck, TrendingUp, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function DashboardPage() {
  const { employee } = useAuth()

  const quickLinks = [
    { label: 'Assets', href: '/assets', icon: Package, color: 'hsl(var(--primary))', roles: ['asset_manager', 'admin'] },
    { label: 'Bookings', href: '/bookings', icon: Calendar, color: 'hsl(var(--accent))' },
    { label: 'Maintenance', href: '/maintenance', icon: Wrench, color: 'hsl(var(--warning))' },
    { label: 'Employees', href: '/employees', icon: Users, color: 'hsl(var(--success))', roles: ['admin', 'asset_manager'] },
    { label: 'Audit', href: '/audit', icon: ClipboardCheck, color: 'hsl(var(--info))', roles: ['admin', 'asset_manager'] },
  ].filter((l) => !l.roles || (employee && l.roles.includes(employee.role as string)))

  return (
    <div className="p-8 space-y-8 animate-fade-in-up">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl text-sm font-bold text-white gradient-brand">
              {employee ? getInitials(employee.name) : '?'}
            </div>
            <div>
              <h1 className="text-2xl font-bold" style={{ color: 'hsl(var(--text-primary))' }}>
                Welcome back, {employee?.name.split(' ')[0] ?? 'there'} 👋
              </h1>
              <p className="text-sm" style={{ color: 'hsl(var(--text-muted))' }}>
                {employee ? ROLE_LABELS[employee.role] : ''} · {employee?.email}
              </p>
            </div>
          </div>
        </div>
        <span className="rounded-full px-3 py-1 text-xs font-medium"
          style={{ background: 'hsl(var(--primary) / 0.12)', color: 'hsl(var(--primary))' }}>
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
        </span>
      </div>

      {/* Stats row placeholder */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Assets', value: '—', icon: Package, color: 'var(--primary)' },
          { label: 'Allocated', value: '—', icon: TrendingUp, color: 'var(--accent)' },
          { label: 'Under Maintenance', value: '—', icon: Wrench, color: 'var(--warning)' },
          { label: 'Active Bookings', value: '—', icon: Calendar, color: 'var(--success)' },
        ].map((stat) => (
          <div key={stat.label} className="card card-hover">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium" style={{ color: 'hsl(var(--text-muted))' }}>{stat.label}</p>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg"
                style={{ background: `hsl(${stat.color} / 0.12)` }}>
                <stat.icon className="h-4 w-4" style={{ color: `hsl(${stat.color})` }} />
              </div>
            </div>
            <p className="text-2xl font-bold" style={{ color: 'hsl(var(--text-primary))' }}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Quick access */}
      <div>
        <h2 className="text-sm font-semibold mb-3" style={{ color: 'hsl(var(--text-muted))' }}>
          QUICK ACCESS
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {quickLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className="card card-hover flex flex-col items-center gap-3 text-center group"
              style={{ padding: '1.25rem' }}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl transition-transform group-hover:scale-110"
                style={{ background: `${link.color}20` }}>
                <link.icon className="h-5 w-5" style={{ color: link.color }} />
              </div>
              <span className="text-sm font-medium" style={{ color: 'hsl(var(--text-primary))' }}>
                {link.label}
              </span>
              <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ color: 'hsl(var(--text-muted))' }} />
            </Link>
          ))}
        </div>
      </div>

      {/* Activity placeholder */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold" style={{ color: 'hsl(var(--text-primary))' }}>Recent Activity</h2>
          <Link to="/activity" className="text-xs font-medium" style={{ color: 'hsl(var(--primary))' }}>
            View all →
          </Link>
        </div>
        <div className="flex flex-col items-center justify-center py-12 gap-3">
          <div className="h-12 w-12 rounded-xl flex items-center justify-center"
            style={{ background: 'hsl(var(--surface-2))' }}>
            <ClipboardCheck className="h-6 w-6" style={{ color: 'hsl(var(--text-muted))' }} />
          </div>
          <p className="text-sm" style={{ color: 'hsl(var(--text-muted))' }}>
            Activity will appear here once you start using AssetFlow
          </p>
        </div>
      </div>
    </div>
  )
}
