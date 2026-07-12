import { useEffect, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { timeAgo } from '@/lib/utils'
import { Activity, ChevronDown, Search, RefreshCw } from 'lucide-react'

interface ActivityLog {
  id: string
  actor_employee_id: string | null
  action: string
  entity_type: string
  entity_id: string | null
  details: any
  created_at: string
  actor?: { name: string; email: string }
}

const ACTION_COLOR: Record<string, string> = {
  // Maintenance
  maintenance_approved: 'hsl(var(--success))',
  maintenance_rejected: 'hsl(var(--danger))',
  maintenance_resolved: 'hsl(var(--info))',
  maintenance_raised:   'hsl(var(--warning))',
  // Allocations
  asset_allocated:      'hsl(var(--primary))',
  asset_returned:       'hsl(var(--accent))',
  // Transfers
  transfer_requested:   'hsl(var(--warning))',
  transfer_approved:    'hsl(var(--success))',
  transfer_rejected:    'hsl(var(--danger))',
  // Bookings
  booking_created:      'hsl(var(--primary))',
  booking_cancelled:    'hsl(var(--danger))',
  // Audit
  audit_cycle_created:  'hsl(var(--info))',
  audit_cycle_closed:   'hsl(var(--success))',
  audit_item_marked:    'hsl(var(--accent))',
}

const ENTITY_TYPES = ['all', 'maintenance_requests', 'assets', 'allocations', 'transfer_requests', 'bookings', 'audit_cycles']

export default function ActivityLogPage() {
  const [logs, setLogs] = useState<ActivityLog[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [entityFilter, setEntityFilter] = useState('all')
  const [page, setPage] = useState(0)
  const PAGE_SIZE = 30

  const fetchLogs = useCallback(async () => {
    setLoading(true)
    let query = (supabase.from('activity_logs') as any)
      .select(`
        *,
        actor:employees!actor_employee_id(name, email)
      `)
      .order('created_at', { ascending: false })
      .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1)

    if (entityFilter !== 'all') {
      query = query.eq('entity_type', entityFilter)
    }

    const { data } = await query
    if (data) setLogs(data)
    setLoading(false)
  }, [page, entityFilter])

  useEffect(() => { fetchLogs() }, [fetchLogs])

  const filtered = search
    ? logs.filter(l =>
        l.action.includes(search.toLowerCase()) ||
        l.entity_type.includes(search.toLowerCase()) ||
        (l.actor as any)?.name?.toLowerCase().includes(search.toLowerCase())
      )
    : logs

  return (
    <div className="p-8 space-y-6 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'hsl(var(--text-primary))' }}>
            Activity Log
          </h1>
          <p className="text-sm mt-1" style={{ color: 'hsl(var(--text-muted))' }}>
            Real-time audit trail of all key actions
          </p>
        </div>
        <button
          onClick={fetchLogs}
          className="flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm transition-colors hover:bg-white/10"
          style={{ color: 'hsl(var(--text-secondary))', border: '1px solid hsl(var(--border-subtle))' }}
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: 'hsl(var(--text-muted))' }} />
          <input
            type="text"
            placeholder="Search actor, action, entity..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full rounded-lg pl-9 pr-4 py-2.5 text-sm outline-none"
            style={{ background: 'hsl(var(--surface-2))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--text-primary))' }}
          />
        </div>
        <div className="relative">
          <select
            value={entityFilter}
            onChange={e => { setEntityFilter(e.target.value); setPage(0) }}
            className="appearance-none rounded-lg pl-4 pr-8 py-2.5 text-sm outline-none"
            style={{ background: 'hsl(var(--surface-2))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--text-primary))' }}
          >
            {ENTITY_TYPES.map(t => (
              <option key={t} value={t} style={{ background: 'hsl(var(--surface-2))' }}>
                {t === 'all' ? 'All Entities' : t.replace(/_/g, ' ')}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 pointer-events-none" style={{ color: 'hsl(var(--text-muted))' }} />
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden p-0">
        {loading ? (
          <div className="space-y-px">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="skeleton h-14 rounded-none" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <Activity className="h-10 w-10 opacity-20" />
            <p className="text-sm" style={{ color: 'hsl(var(--text-muted))' }}>No activity logs found.</p>
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead style={{ background: 'hsl(var(--surface-2))', borderBottom: '1px solid hsl(var(--border))' }}>
              <tr>
                <th className="px-5 py-3.5 font-medium text-xs uppercase tracking-wide" style={{ color: 'hsl(var(--text-secondary))' }}>Time</th>
                <th className="px-5 py-3.5 font-medium text-xs uppercase tracking-wide" style={{ color: 'hsl(var(--text-secondary))' }}>Actor</th>
                <th className="px-5 py-3.5 font-medium text-xs uppercase tracking-wide" style={{ color: 'hsl(var(--text-secondary))' }}>Action</th>
                <th className="px-5 py-3.5 font-medium text-xs uppercase tracking-wide" style={{ color: 'hsl(var(--text-secondary))' }}>Entity</th>
                <th className="px-5 py-3.5 font-medium text-xs uppercase tracking-wide" style={{ color: 'hsl(var(--text-secondary))' }}>Details</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((log) => {
                const color = ACTION_COLOR[log.action] ?? 'hsl(var(--text-muted))'
                const actor = log.actor as any
                return (
                  <tr
                    key={log.id}
                    className="border-t transition-colors hover:bg-white/[0.03]"
                    style={{ borderColor: 'hsl(var(--border-subtle))' }}
                  >
                    <td className="px-5 py-3.5 whitespace-nowrap" style={{ color: 'hsl(var(--text-muted))' }}>
                      <div className="text-xs">{timeAgo(log.created_at)}</div>
                      <div className="text-[10px] mt-0.5 opacity-60">
                        {new Date(log.created_at).toLocaleString('en-IN', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' })}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      {actor ? (
                        <>
                          <div className="font-medium text-xs" style={{ color: 'hsl(var(--text-primary))' }}>{actor.name}</div>
                          <div className="text-[10px] mt-0.5" style={{ color: 'hsl(var(--text-muted))' }}>{actor.email}</div>
                        </>
                      ) : (
                        <span className="text-xs" style={{ color: 'hsl(var(--text-muted))' }}>System</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
                        style={{ background: `${color}18`, color, border: `1px solid ${color}30` }}
                      >
                        <span className="h-1.5 w-1.5 rounded-full inline-block" style={{ background: color }} />
                        {log.action.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="text-xs font-medium capitalize" style={{ color: 'hsl(var(--text-secondary))' }}>
                        {log.entity_type.replace(/_/g, ' ')}
                      </div>
                      {log.entity_id && (
                        <div className="text-[10px] font-mono mt-0.5 opacity-40">
                          {log.entity_id.slice(0, 8)}…
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3.5 max-w-xs">
                      <div className="text-xs truncate" style={{ color: 'hsl(var(--text-muted))' }}>
                        {log.details && Object.keys(log.details).length > 0
                          ? Object.entries(log.details).slice(0, 2).map(([k, v]) => `${k}: ${v}`).join(' · ')
                          : '—'}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {!loading && (
        <div className="flex items-center justify-between">
          <p className="text-xs" style={{ color: 'hsl(var(--text-muted))' }}>
            Page {page + 1} · showing up to {PAGE_SIZE} records
          </p>
          <div className="flex gap-2">
            <button
              disabled={page === 0}
              onClick={() => setPage(p => p - 1)}
              className="rounded-lg px-3 py-1.5 text-xs transition-colors disabled:opacity-40 hover:bg-white/10"
              style={{ color: 'hsl(var(--text-secondary))', border: '1px solid hsl(var(--border-subtle))' }}
            >
              Previous
            </button>
            <button
              disabled={logs.length < PAGE_SIZE}
              onClick={() => setPage(p => p + 1)}
              className="rounded-lg px-3 py-1.5 text-xs transition-colors disabled:opacity-40 hover:bg-white/10"
              style={{ color: 'hsl(var(--text-secondary))', border: '1px solid hsl(var(--border-subtle))' }}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
