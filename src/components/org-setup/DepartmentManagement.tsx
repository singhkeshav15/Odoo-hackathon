import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/lib/database.types'
import { Plus, Edit2, CheckCircle2, XCircle } from 'lucide-react'

type Department = Database['public']['Tables']['departments']['Row']
type Employee = Database['public']['Tables']['employees']['Row']

export default function DepartmentManagement() {
  const [departments, setDepartments] = useState<Department[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)

  const [isEditing, setIsEditing] = useState(false)
  const [currentDept, setCurrentDept] = useState<Partial<Department> | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    setLoading(true)
    const [deptRes, empRes] = await Promise.all([
      supabase.from('departments').select('*').order('name'),
      supabase.from('employees').select('id, name, email').order('name'),
    ])
    if (deptRes.data) setDepartments(deptRes.data)
    if (empRes.data) setEmployees(empRes.data)
    setLoading(false)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentDept?.name) return

    if (currentDept.id) {
      await (supabase.from('departments') as any).update({
        name: currentDept.name,
        parent_department_id: currentDept.parent_department_id || null,
        head_employee_id: currentDept.head_employee_id || null,
        status: currentDept.status || 'active',
      }).eq('id', currentDept.id)
    } else {
      await (supabase.from('departments') as any).insert([{
        name: currentDept.name,
        parent_department_id: currentDept.parent_department_id || null,
        head_employee_id: currentDept.head_employee_id || null,
        status: currentDept.status || 'active',
      } as any])
    }
    setIsEditing(false)
    fetchData()
  }

  if (loading) return <div className="text-sm" style={{ color: 'hsl(var(--text-muted))' }}>Loading departments...</div>

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold" style={{ color: 'hsl(var(--text-primary))' }}>Departments</h2>
        <button
          onClick={() => {
            setCurrentDept({ name: '', status: 'active' })
            setIsEditing(true)
          }}
          className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
          style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))' }}
        >
          <Plus className="h-4 w-4" /> Add Department
        </button>
      </div>

      <div className="card overflow-hidden p-0">
        <table className="w-full text-left text-sm">
          <thead style={{ background: 'hsl(var(--surface-2))', borderBottom: '1px solid hsl(var(--border))' }}>
            <tr>
              <th className="px-6 py-4 font-medium" style={{ color: 'hsl(var(--text-secondary))' }}>Name</th>
              <th className="px-6 py-4 font-medium" style={{ color: 'hsl(var(--text-secondary))' }}>Parent Dept</th>
              <th className="px-6 py-4 font-medium" style={{ color: 'hsl(var(--text-secondary))' }}>Head</th>
              <th className="px-6 py-4 font-medium" style={{ color: 'hsl(var(--text-secondary))' }}>Status</th>
              <th className="px-6 py-4 font-medium text-right" style={{ color: 'hsl(var(--text-secondary))' }}>Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[hsl(var(--border-subtle))]">
            {departments.map((dept) => {
              const parent = departments.find((d) => d.id === dept.parent_department_id)
              const head = employees.find((e) => e.id === dept.head_employee_id)
              return (
                <tr key={dept.id} className="transition-colors hover:bg-white/5" style={{ color: 'hsl(var(--text-primary))' }}>
                  <td className="px-6 py-4 font-medium">{dept.name}</td>
                  <td className="px-6 py-4" style={{ color: 'hsl(var(--text-secondary))' }}>{parent?.name || '—'}</td>
                  <td className="px-6 py-4" style={{ color: 'hsl(var(--text-secondary))' }}>{head?.name || '—'}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${dept.status === 'active' ? 'badge-available' : 'badge-retired'}`}>
                      {dept.status === 'active' ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                      {dept.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => {
                        setCurrentDept(dept)
                        setIsEditing(true)
                      }}
                      className="rounded p-2 transition-colors hover:bg-white/10"
                      style={{ color: 'hsl(var(--text-muted))' }}
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              )
            })}
            {departments.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-sm" style={{ color: 'hsl(var(--text-muted))' }}>
                  No departments found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isEditing && currentDept && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="card w-full max-w-md animate-fade-in-up">
            <h3 className="text-xl font-bold mb-4" style={{ color: 'hsl(var(--text-primary))' }}>
              {currentDept.id ? 'Edit Department' : 'New Department'}
            </h3>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium" style={{ color: 'hsl(var(--text-secondary))' }}>Name</label>
                <input
                  required
                  value={currentDept.name || ''}
                  onChange={(e) => setCurrentDept({ ...currentDept, name: e.target.value })}
                  className="w-full rounded-lg px-4 py-2.5 text-sm outline-none transition-all"
                  style={{ background: 'hsl(var(--surface-2))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--text-primary))' }}
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium" style={{ color: 'hsl(var(--text-secondary))' }}>Parent Department</label>
                <select
                  value={currentDept.parent_department_id || ''}
                  onChange={(e) => setCurrentDept({ ...currentDept, parent_department_id: e.target.value })}
                  className="w-full rounded-lg px-4 py-2.5 text-sm outline-none transition-all"
                  style={{ background: 'hsl(var(--surface-2))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--text-primary))' }}
                >
                  <option value="">None (Top Level)</option>
                  {departments
                    .filter((d) => d.id !== currentDept.id)
                    .map((d) => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium" style={{ color: 'hsl(var(--text-secondary))' }}>Department Head</label>
                <select
                  value={currentDept.head_employee_id || ''}
                  onChange={(e) => setCurrentDept({ ...currentDept, head_employee_id: e.target.value })}
                  className="w-full rounded-lg px-4 py-2.5 text-sm outline-none transition-all"
                  style={{ background: 'hsl(var(--surface-2))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--text-primary))' }}
                >
                  <option value="">Unassigned</option>
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>{e.name} ({e.email})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium" style={{ color: 'hsl(var(--text-secondary))' }}>Status</label>
                <select
                  value={currentDept.status || 'active'}
                  onChange={(e) => setCurrentDept({ ...currentDept, status: e.target.value as 'active' | 'inactive' })}
                  className="w-full rounded-lg px-4 py-2.5 text-sm outline-none transition-all"
                  style={{ background: 'hsl(var(--surface-2))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--text-primary))' }}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div className="mt-6 flex justify-end gap-3 border-t pt-4" style={{ borderColor: 'hsl(var(--border-subtle))' }}>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="rounded-lg px-4 py-2 text-sm font-medium transition-colors hover:bg-white/10"
                  style={{ color: 'hsl(var(--text-secondary))' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                  style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))' }}
                >
                  Save Department
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
