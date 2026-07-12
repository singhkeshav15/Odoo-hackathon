import { useState } from 'react'
import { Building2, Tags, Users } from 'lucide-react'
import DepartmentManagement from '@/components/org-setup/DepartmentManagement'
import CategoryManagement from '@/components/org-setup/CategoryManagement'
import EmployeeDirectory from '@/components/org-setup/EmployeeDirectory'

type Tab = 'departments' | 'categories' | 'employees'

export default function OrgSetupPage() {
  const [activeTab, setActiveTab] = useState<Tab>('departments')

  const tabs: { id: Tab; label: string; icon: typeof Building2 }[] = [
    { id: 'departments', label: 'Departments', icon: Building2 },
    { id: 'categories', label: 'Asset Categories', icon: Tags },
    { id: 'employees', label: 'Employee Directory', icon: Users },
  ]

  return (
    <div className="p-8 space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: 'hsl(var(--text-primary))' }}>
          Organization Setup
        </h1>
        <p className="text-sm mt-1" style={{ color: 'hsl(var(--text-muted))' }}>
          Manage your company's departments, asset categories, and employee access.
        </p>
      </div>

      <div className="border-b" style={{ borderColor: 'hsl(var(--border-subtle))' }}>
        <nav className="flex space-x-6">
          {tabs.map((tab) => {
            const active = activeTab === tab.id
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 pb-4 text-sm font-medium transition-colors border-b-2 ${
                  active
                    ? 'border-primary text-primary'
                    : 'border-transparent hover:text-white/80'
                }`}
                style={{
                  borderColor: active ? 'hsl(var(--primary))' : 'transparent',
                  color: active ? 'hsl(var(--primary))' : 'hsl(var(--text-secondary))',
                }}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            )
          })}
        </nav>
      </div>

      <div className="pt-2">
        {activeTab === 'departments' && <DepartmentManagement />}
        {activeTab === 'categories' && <CategoryManagement />}
        {activeTab === 'employees' && <EmployeeDirectory />}
      </div>
    </div>
  )
}
