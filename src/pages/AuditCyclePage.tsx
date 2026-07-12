import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { logActivity } from '@/lib/activityLog'
import { formatDate } from '@/lib/utils'
import {
  ClipboardList, Plus, ChevronRight, CheckCircle2,
  XCircle, AlertTriangle, Loader2, X, ShieldAlert, Lock
} from 'lucide-react'

// ── Types ────────────────────────────────────────────────────────────────────
interface AuditCycle {
  id: string
  scope_department_id: string | null
  scope_location: string | null
  date_range_start: string
  date_range_end: string
  status: 'open' | 'closed'
  created_at: string
  scope_dept?: { name: string }
}

interface AuditItem {
  id: string
  audit_cycle_id: string
  asset_id: string
  verified_by: string | null
  result: 'verified' | 'missing' | 'damaged' | null
  notes: string | null
  created_at: string
  asset?: { name: string; asset_tag: string; status: string }
}

interface Department { id: string; name: string }
interface Asset { id: string; name: string; asset_tag: string; status: string; department_id: string | null }

const RESULT_CFG = {
  verified: { label: 'Verified', cls: 'badge-available', icon: CheckCircle2 },
  missing:  { label: 'Missing',  cls: 'badge-lost',       icon: XCircle },
  damaged:  { label: 'Damaged',  cls: 'badge-under_maintenance', icon: AlertTriangle },
}

// ── Main Component ───────────────────────────────────────────────────────────
export default function AuditCyclePage() {
  const { employee, role } = useAuth()
  const canManage = role === 'admin' || role === 'asset_manager'

  const [cycles, setCycles] = useState<AuditCycle[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [assets, setAssets] = useState<Asset[]>([])
  const [loading, setLoading] = useState(true)

  // Active cycle panel
  const [activeCycle, setActiveCycle] = useState<AuditCycle | null>(null)
  const [auditItems, setAuditItems] = useState<AuditItem[]>([])
  const [itemsLoading, setItemsLoading] = useState(false)

  // Create form
  const [showForm, setShowForm] = useState(false)
  const [fDeptId, setFDeptId] = useState('')
  const [fLocation, setFLocation] = useState('')
  const [fStart, setFStart] = useState(new Date().toISOString().split('T')[0])
  const [fEnd, setFEnd] = useState(new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0])
  const [formLoading, setFormLoading] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  useEffect(() => { fetchData() }, [])

  async function fetchData() {
    setLoading(true)
    const [cycleRes, deptRes, assetRes] = await Promise.all([
      (supabase.from('audit_cycles') as any)
        .select('*, scope_dept:departments!scope_department_id(name)')
        .order('created_at', { ascending: false }),
      supabase.from('departments').select('id, name').order('name'),
      supabase.from('assets').select('id, name, asset_tag, status, department_id').order('name'),
    ])
    if (cycleRes.data) setCycles(cycleRes.data)
    if (deptRes.data) setDepartments(deptRes.data)
    if (assetRes.data) setAssets(assetRes.data)
    setLoading(false)
  }

  async function openCycle(cycle: AuditCycle) {
    setActiveCycle(cycle)
    setItemsLoading(true)
    // Load existing audit items for this cycle
    const { data } = await (supabase.from('audit_items') as any)
      .select('*, asset:assets(name, asset_tag, status)')
      .eq('audit_cycle_id', cycle.id)

    // Determine in-scope assets
    let scopedAssets = assets
    if (cycle.scope_department_id) {
      scopedAssets = assets.filter(a => a.department_id === cycle.scope_department_id)
    }

    // Merge: ensure every in-scope asset has an item
    const existingMap = new Map<string, AuditItem>((data ?? []).map((i: AuditItem) => [i.asset_id, i]))
    const merged: AuditItem[] = scopedAssets.map(a => {
      if (existingMap.has(a.id)) return existingMap.get(a.id)!
      // Placeholder — not yet inserted
      return {
        id: `placeholder-${a.id}`,
        audit_cycle_id: cycle.id,
        asset_id: a.id,
        verified_by: null,
        result: null,
        notes: null,
        created_at: '',
        asset: { name: a.name, asset_tag: a.asset_tag, status: a.status },
      }
    })
    setAuditItems(merged)
    setItemsLoading(false)
  }

  async function handleCreateCycle(e: React.FormEvent) {
    e.preventDefault()
    if (!employee) return
    setFormLoading(true)
    setFormError(null)
    const { data, error } = await (supabase.from('audit_cycles') as any).insert([{
      scope_department_id: fDeptId || null,
      scope_location: fLocation || null,
      date_range_start: fStart,
      date_range_end: fEnd,
      status: 'open',
    }]).select().single()
    setFormLoading(false)
    if (error) { setFormError(error.message); return }
    await logActivity({ actorEmployeeId: employee.id, action: 'audit_cycle_created', entityType: 'audit_cycles', entityId: data?.id })
    setShowForm(false)
    fetchData()
  }

  async function markResult(item: AuditItem, result: 'verified' | 'missing' | 'damaged') {
    if (!employee) return
    setActionError(null)
    if (item.id.startsWith('placeholder-')) {
      // First time — insert
      const { data, error } = await (supabase.from('audit_items') as any).insert([{
        audit_cycle_id: item.audit_cycle_id,
        asset_id: item.asset_id,
        verified_by: employee.id,
        result,
        notes: null,
      }]).select().single()
      if (error) { setActionError(error.message); return }
      setAuditItems(prev => prev.map(i => i.id === item.id ? { ...data, asset: item.asset } : i))
    } else {
      const { error } = await (supabase.from('audit_items') as any)
        .update({ result, verified_by: employee.id })
        .eq('id', item.id)
      if (error) { setActionError(error.message); return }
      setAuditItems(prev => prev.map(i => i.id === item.id ? { ...i, result, verified_by: employee.id } : i))
    }
    await logActivity({ actorEmployeeId: employee.id, action: 'audit_item_marked', entityType: 'audit_items', entityId: item.asset_id, details: { result } })
  }

  async function closeCycle(cycle: AuditCycle) {
    if (!employee) return
    setActionError(null)
    // 1. Close the cycle
    await (supabase.from('audit_cycles') as any).update({ status: 'closed' }).eq('id', cycle.id)

    // 2. Mark confirmed-missing assets as 'lost'
    const missingItems = auditItems.filter(i => i.result === 'missing')
    if (missingItems.length > 0) {
      await Promise.all(missingItems.map(i =>
        (supabase.from('assets') as any).update({ status: 'lost' }).eq('id', i.asset_id)
      ))
    }
    await logActivity({ actorEmployeeId: employee.id, action: 'audit_cycle_closed', entityType: 'audit_cycles', entityId: cycle.id, details: { missing: missingItems.length } })
    setActiveCycle(null)
    fetchData()
  }

  // ── Discrepancy list ───────────────────────────────────────────────────────
  const discrepancies = auditItems.filter(i => i.result === 'missing' || i.result === 'damaged')
  const unverified = auditItems.filter(i => !i.result)

  return (
    <div className="p-8 space-y-6 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'hsl(var(--text-primary))' }}>Audit Cycles</h1>
          <p className="text-sm mt-1" style={{ color: 'hsl(var(--text-muted))' }}>
            Create, conduct and close asset verification cycles
          </p>
        </div>
        {canManage && !activeCycle && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all hover:opacity-90"
            style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))' }}
          >
            <Plus className="h-4 w-4" /> New Audit Cycle
          </button>
        )}
        {activeCycle && (
          <button
            onClick={() => setActiveCycle(null)}
            className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all hover:bg-white/10"
            style={{ color: 'hsl(var(--text-secondary))', border: '1px solid hsl(var(--border-subtle))' }}
          >
            <X className="h-4 w-4" /> Back to cycles
          </button>
        )}
      </div>

      {actionError && (
        <div className="flex items-center gap-2 rounded-lg p-3 text-sm"
          style={{ background: 'hsl(var(--danger)/0.1)', border: '1px solid hsl(var(--danger)/0.3)', color: 'hsl(var(--danger))' }}>
          <ShieldAlert className="h-4 w-4 shrink-0" /> {actionError}
        </div>
      )}

      {/* ── AUDIT ITEM VIEW ────────────────────────────────────────────── */}
      {activeCycle && (
        <div className="space-y-6">
          {/* Cycle info strip */}
          <div className="rounded-xl px-5 py-4 flex flex-wrap gap-4 items-center justify-between"
            style={{ background: 'hsl(var(--surface-2))', border: '1px solid hsl(var(--border-subtle))' }}>
            <div className="space-y-1">
              <div className="text-sm font-semibold" style={{ color: 'hsl(var(--text-primary))' }}>
                {activeCycle.scope_dept ? `Department: ${(activeCycle.scope_dept as any).name}` :
                 activeCycle.scope_location ? `Location: ${activeCycle.scope_location}` : 'Full Scope'}
              </div>
              <div className="text-xs" style={{ color: 'hsl(var(--text-muted))' }}>
                {formatDate(activeCycle.date_range_start)} → {formatDate(activeCycle.date_range_end)}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${activeCycle.status === 'open' ? 'badge-available' : 'badge-retired'}`}>
                {activeCycle.status}
              </span>
              {canManage && activeCycle.status === 'open' && (
                <button
                  onClick={() => closeCycle(activeCycle)}
                  className="flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-all hover:opacity-90"
                  style={{ background: 'hsl(var(--danger)/0.12)', color: 'hsl(var(--danger))', border: '1px solid hsl(var(--danger)/0.3)' }}
                >
                  <Lock className="h-3.5 w-3.5" /> Close Cycle
                </button>
              )}
            </div>
          </div>

          {/* Discrepancy banner */}
          {discrepancies.length > 0 && (
            <div className="rounded-xl p-4 space-y-3"
              style={{ background: 'hsl(var(--danger)/0.08)', border: '1px solid hsl(var(--danger)/0.25)' }}>
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" style={{ color: 'hsl(var(--danger))' }} />
                <span className="text-sm font-semibold" style={{ color: 'hsl(var(--danger))' }}>
                  Discrepancy List ({discrepancies.length} flagged)
                </span>
              </div>
              <div className="grid gap-2">
                {discrepancies.map(item => {
                  const cfg = RESULT_CFG[item.result!]
                  const Icon = cfg.icon
                  return (
                    <div key={item.id} className="flex items-center gap-3 rounded-lg px-3 py-2"
                      style={{ background: 'hsl(var(--danger)/0.07)' }}>
                      <Icon className="h-4 w-4 shrink-0" style={{ color: item.result === 'missing' ? 'hsl(var(--danger))' : 'hsl(var(--warning))' }} />
                      <span className="text-sm font-medium" style={{ color: 'hsl(var(--text-primary))' }}>
                        {item.asset?.name}
                      </span>
                      <span className="text-xs font-mono opacity-50">{item.asset?.asset_tag}</span>
                      <span className={`ml-auto rounded-full px-2 py-0.5 text-xs font-medium ${cfg.cls}`}>
                        {cfg.label}
                      </span>
                    </div>
                  )
                })}
              </div>
              {activeCycle.status === 'open' && discrepancies.some(i => i.result === 'missing') && (
                <p className="text-xs" style={{ color: 'hsl(var(--text-muted))' }}>
                  Closing this cycle will set all <strong>missing</strong> assets to status <strong>lost</strong>.
                </p>
              )}
            </div>
          )}

          {/* Asset results table */}
          {itemsLoading ? (
            <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-14 rounded-xl" />)}</div>
          ) : (
            <div className="card overflow-hidden p-0">
              <div className="flex items-center justify-between px-5 py-3.5"
                style={{ background: 'hsl(var(--surface-2))', borderBottom: '1px solid hsl(var(--border))' }}>
                <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'hsl(var(--text-secondary))' }}>
                  {auditItems.length} assets in scope · {unverified.length} pending
                </span>
              </div>
              <table className="w-full text-left text-sm">
                <thead style={{ background: 'hsl(var(--surface-2))', borderBottom: '1px solid hsl(var(--border))' }}>
                  <tr>
                    <th className="px-5 py-3 font-medium text-xs" style={{ color: 'hsl(var(--text-secondary))' }}>Asset</th>
                    <th className="px-5 py-3 font-medium text-xs" style={{ color: 'hsl(var(--text-secondary))' }}>Current Status</th>
                    <th className="px-5 py-3 font-medium text-xs" style={{ color: 'hsl(var(--text-secondary))' }}>Audit Result</th>
                    {activeCycle.status === 'open' && (
                      <th className="px-5 py-3 font-medium text-xs text-right" style={{ color: 'hsl(var(--text-secondary))' }}>Mark As</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {auditItems.map(item => {
                    const resCfg = item.result ? RESULT_CFG[item.result] : null
                    return (
                      <tr key={item.id} className="border-t transition-colors hover:bg-white/[0.03]"
                        style={{ borderColor: 'hsl(var(--border-subtle))' }}>
                        <td className="px-5 py-3">
                          <div className="font-medium text-sm" style={{ color: 'hsl(var(--text-primary))' }}>{item.asset?.name}</div>
                          <div className="text-xs font-mono mt-0.5 opacity-50">{item.asset?.asset_tag}</div>
                        </td>
                        <td className="px-5 py-3">
                          <span className={`badge-${item.asset?.status} rounded-full px-2.5 py-1 text-xs font-medium`}>
                            {item.asset?.status?.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          {resCfg ? (
                            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${resCfg.cls}`}>
                              <resCfg.icon className="h-3 w-3" /> {resCfg.label}
                            </span>
                          ) : (
                            <span className="text-xs" style={{ color: 'hsl(var(--text-muted))' }}>Pending</span>
                          )}
                        </td>
                        {activeCycle.status === 'open' && (
                          <td className="px-5 py-3">
                            <div className="flex items-center justify-end gap-2">
                              {(['verified', 'missing', 'damaged'] as const).map(r => (
                                <button
                                  key={r}
                                  onClick={() => markResult(item, r)}
                                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all capitalize
                                    ${item.result === r ? RESULT_CFG[r].cls : 'hover:bg-white/10'}`}
                                  style={item.result !== r ? { color: 'hsl(var(--text-muted))', border: '1px solid hsl(var(--border-subtle))' } : {}}
                                >
                                  {r}
                                </button>
                              ))}
                            </div>
                          </td>
                        )}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── CYCLE LIST VIEW ────────────────────────────────────────────── */}
      {!activeCycle && (
        loading ? (
          <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-20 rounded-xl" />)}</div>
        ) : cycles.length === 0 ? (
          <div className="card flex flex-col items-center justify-center py-16 gap-3">
            <ClipboardList className="h-10 w-10 opacity-20" />
            <p className="text-sm" style={{ color: 'hsl(var(--text-muted))' }}>No audit cycles yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {cycles.map(cycle => (
              <button
                key={cycle.id}
                onClick={() => openCycle(cycle)}
                className="w-full text-left card card-hover flex items-center gap-5 transition-all"
              >
                <ClipboardList className="h-8 w-8 shrink-0 opacity-60" style={{ color: cycle.status === 'open' ? 'hsl(var(--primary))' : 'hsl(var(--text-muted))' }} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm" style={{ color: 'hsl(var(--text-primary))' }}>
                      {cycle.scope_dept ? `Dept: ${(cycle.scope_dept as any).name}` :
                       cycle.scope_location ? `Location: ${cycle.scope_location}` : 'Full Scope Audit'}
                    </span>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${cycle.status === 'open' ? 'badge-available' : 'badge-retired'}`}>
                      {cycle.status}
                    </span>
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: 'hsl(var(--text-muted))' }}>
                    {formatDate(cycle.date_range_start)} → {formatDate(cycle.date_range_end)}
                    &nbsp;·&nbsp; Created {formatDate(cycle.created_at)}
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0" style={{ color: 'hsl(var(--text-muted))' }} />
              </button>
            ))}
          </div>
        )
      )}

      {/* ── CREATE CYCLE MODAL ─────────────────────────────────────────── */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="card w-full max-w-md animate-fade-in-up">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold" style={{ color: 'hsl(var(--text-primary))' }}>New Audit Cycle</h3>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-lg hover:bg-white/10 transition-colors" style={{ color: 'hsl(var(--text-muted))' }}>
                <X className="h-4 w-4" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 text-sm rounded-lg p-3"
                style={{ background: 'hsl(var(--danger)/0.1)', border: '1px solid hsl(var(--danger)/0.3)', color: 'hsl(var(--danger))' }}>
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateCycle} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium" style={{ color: 'hsl(var(--text-secondary))' }}>
                  Scope Department <span className="opacity-50">(optional)</span>
                </label>
                <select
                  value={fDeptId}
                  onChange={e => setFDeptId(e.target.value)}
                  className="w-full rounded-lg px-4 py-2.5 text-sm outline-none"
                  style={{ background: 'hsl(var(--surface-2))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--text-primary))' }}
                >
                  <option value="" style={{ background: 'hsl(var(--surface-2))' }}>All Departments</option>
                  {departments.map(d => (
                    <option key={d.id} value={d.id} style={{ background: 'hsl(var(--surface-2))' }}>{d.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium" style={{ color: 'hsl(var(--text-secondary))' }}>
                  Scope Location <span className="opacity-50">(optional)</span>
                </label>
                <input
                  type="text"
                  value={fLocation}
                  onChange={e => setFLocation(e.target.value)}
                  placeholder="e.g. Floor 3, Server Room"
                  className="w-full rounded-lg px-4 py-2.5 text-sm outline-none"
                  style={{ background: 'hsl(var(--surface-2))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--text-primary))' }}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-sm font-medium" style={{ color: 'hsl(var(--text-secondary))' }}>Start Date</label>
                  <input
                    required
                    type="date"
                    value={fStart}
                    onChange={e => setFStart(e.target.value)}
                    className="w-full rounded-lg px-4 py-2.5 text-sm outline-none"
                    style={{ background: 'hsl(var(--surface-2))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--text-primary))' }}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium" style={{ color: 'hsl(var(--text-secondary))' }}>End Date</label>
                  <input
                    required
                    type="date"
                    value={fEnd}
                    onChange={e => setFEnd(e.target.value)}
                    className="w-full rounded-lg px-4 py-2.5 text-sm outline-none"
                    style={{ background: 'hsl(var(--surface-2))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--text-primary))' }}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2 border-t" style={{ borderColor: 'hsl(var(--border-subtle))' }}>
                <button type="button" onClick={() => setShowForm(false)}
                  className="rounded-lg px-4 py-2 text-sm hover:bg-white/10 transition-colors"
                  style={{ color: 'hsl(var(--text-secondary))' }}>
                  Cancel
                </button>
                <button type="submit" disabled={formLoading}
                  className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-60"
                  style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))' }}>
                  {formLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Create Cycle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
