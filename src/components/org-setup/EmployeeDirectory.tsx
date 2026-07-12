import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/lib/database.types'
import { ROLE_LABELS } from '@/lib/utils'
import { ShieldAlert } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'

type Employee = Database['public']['Tables']['employees']['Row']
type Department = Database['public']['Tables']['departments']['Row']

export default function EmployeeDirectory() {
  const { employee: currentUser } = useAuth()
  const [employees, setEmployees] = useState<Employee[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    setLoading(true)
    const [empRes, deptRes] = await Promise.all([
      supabase.from('employees').select('*').order('name'),
      supabase.from('departments').select('id, name').order('name'),
    ])
    if (empRes.data) setEmployees(empRes.data)
    if (deptRes.data) setDepartments(deptRes.data)
    setLoading(false)
  }

  const handleRoleChange = async (employeeId: string, newRole: Employee['role']) => {
    if (currentUser?.role !== 'admin') {
      setError('Only administrators can change roles.')
      return
    }
    const { error } = await (supabase.from('employees') as any).update({ role: newRole }).eq('id', employeeId)
    if (error) {
      setError(error.message)
    } else {
      fetchData()
    }
  }

  const handleDepartmentChange = async (employeeId: string, departmentId: string) => {
    if (currentUser?.role !== 'admin') {
      setError('Only administrators can change departments.')
      return
    }
    const val = departmentId === '' ? null : departmentId
    const { error } = await (supabase.from('employees') as any).update({ department_id: val }).eq('id', employeeId)
    if (error) {
      setError(error.message)
    } else {
      fetchData()
    }
  }

  const handleStatusChange = async (employeeId: string, status: Employee['status']) => {
    if (currentUser?.role !== 'admin') {
      setError('Only administrators can change status.')
      return
    }
    const { error } = await (supabase.from('employees') as any).update({ status }).eq('id', employeeId)
    if (error) {
      setError(error.message)
    } else {
      fetchData()
    }
  }

  if (loading) return <div className="text-sm" style={{ color: 'hsl(var(--text-muted))' }}>Loading employees...</div>

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold" style={{ color: 'hsl(var(--text-primary))' }}>Employee Directory</h2>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-lg p-3"
          style={{ background: 'hsl(var(--danger) / 0.1)', border: '1px solid hsl(var(--danger) / 0.25)', color: 'hsl(var(--danger))' }}>
          <ShieldAlert className="h-4 w-4 mt-0.5 shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead style={{ background: 'hsl(var(--surface-2))', borderBottom: '1px solid hsl(var(--border))' }}>
              <tr>
                <th className="px-6 py-4 font-medium" style={{ color: 'hsl(var(--text-secondary))' }}>Employee</th>
                <th className="px-6 py-4 font-medium" style={{ color: 'hsl(var(--text-secondary))' }}>Department</th>
                <th className="px-6 py-4 font-medium" style={{ color: 'hsl(var(--text-secondary))' }}>Role</th>
                <th className="px-6 py-4 font-medium" style={{ color: 'hsl(var(--text-secondary))' }}>Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[hsl(var(--border-subtle))]">
              {employees.map((emp) => {
                const isSelf = currentUser?.id === emp.id
                return (
                  <tr key={emp.id} className="transition-colors hover:bg-white/5" style={{ color: 'hsl(var(--text-primary))' }}>
                    <td className="px-6 py-4">
                      <div className="font-medium">{emp.name} {isSelf && <span className="text-xs ml-2 text-primary">(You)</span>}</div>
                      <div className="text-xs" style={{ color: 'hsl(var(--text-muted))' }}>{emp.email}</div>
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={emp.department_id || ''}
                        onChange={(e) => handleDepartmentChange(emp.id, e.target.value)}
                        disabled={currentUser?.role !== 'admin'}
                        className="rounded px-2 py-1 outline-none text-sm bg-transparent transition-colors hover:bg-white/10 border border-transparent focus:border-primary disabled:opacity-70 disabled:hover:bg-transparent"
                        style={{ color: 'hsl(var(--text-primary))' }}
                      >
                        <option value="" style={{ background: 'hsl(var(--surface-2))' }}>Unassigned</option>
                        {departments.map(d => (
                          <option key={d.id} value={d.id} style={{ background: 'hsl(var(--surface-2))' }}>{d.name}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={emp.role}
                        onChange={(e) => handleRoleChange(emp.id, e.target.value as Employee['role'])}
                        disabled={currentUser?.role !== 'admin' || isSelf} // Cannot change own role
                        className={`rounded px-2 py-1 outline-none text-sm font-medium transition-colors hover:opacity-80 disabled:opacity-70 border border-transparent focus:border-white/20 badge-${emp.role}`}
                      >
                        {(Object.entries(ROLE_LABELS) as [Employee['role'], string][]).map(([val, label]) => (
                          <option key={val} value={val} style={{ background: 'hsl(var(--surface-2))', color: 'white' }}>{label}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-6 py-4">
                       <select
                        value={emp.status}
                        onChange={(e) => handleStatusChange(emp.id, e.target.value as Employee['status'])}
                        disabled={currentUser?.role !== 'admin' || isSelf}
                        className="rounded px-2 py-1 outline-none text-sm bg-transparent transition-colors hover:bg-white/10 border border-transparent focus:border-primary disabled:opacity-70"
                        style={{ color: emp.status === 'active' ? 'hsl(145 65% 60%)' : 'hsl(var(--text-muted))' }}
                      >
                        <option value="active" style={{ background: 'hsl(var(--surface-2))' }}>Active</option>
                        <option value="inactive" style={{ background: 'hsl(var(--surface-2))' }}>Inactive</option>
                      </select>
                    </td>
                  </tr>
                )
              })}
              {employees.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-sm" style={{ color: 'hsl(var(--text-muted))' }}>
                    No employees found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
