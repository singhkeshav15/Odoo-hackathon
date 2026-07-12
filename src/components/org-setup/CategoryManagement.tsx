import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/lib/database.types'
import { Plus, Edit2, Trash2 } from 'lucide-react'

type Category = Database['public']['Tables']['asset_categories']['Row']

interface CustomField {
  name: string
  type: 'text' | 'number' | 'date'
}

export default function CategoryManagement() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [currentCategory, setCurrentCategory] = useState<Partial<Category> | null>(null)
  const [customFields, setCustomFields] = useState<CustomField[]>([])

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    setLoading(true)
    const { data } = await supabase.from('asset_categories').select('*').order('name')
    if (data) setCategories(data)
    setLoading(false)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentCategory?.name) return

    const payload = {
      name: currentCategory.name,
      custom_fields: customFields as any,
    }

    if (currentCategory.id) {
      await (supabase.from('asset_categories') as any).update(payload).eq('id', currentCategory.id)
    } else {
      await (supabase.from('asset_categories') as any).insert([payload])
    }
    setIsEditing(false)
    fetchData()
  }

  const addField = () => {
    setCustomFields([...customFields, { name: '', type: 'text' }])
  }

  const removeField = (index: number) => {
    setCustomFields(customFields.filter((_, i) => i !== index))
  }

  const updateField = (index: number, field: Partial<CustomField>) => {
    const newFields = [...customFields]
    newFields[index] = { ...newFields[index], ...field }
    setCustomFields(newFields)
  }

  if (loading) return <div className="text-sm" style={{ color: 'hsl(var(--text-muted))' }}>Loading categories...</div>

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold" style={{ color: 'hsl(var(--text-primary))' }}>Asset Categories</h2>
        <button
          onClick={() => {
            setCurrentCategory({ name: '' })
            setCustomFields([])
            setIsEditing(true)
          }}
          className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
          style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))' }}
        >
          <Plus className="h-4 w-4" /> Add Category
        </button>
      </div>

      <div className="card overflow-hidden p-0">
        <table className="w-full text-left text-sm">
          <thead style={{ background: 'hsl(var(--surface-2))', borderBottom: '1px solid hsl(var(--border))' }}>
            <tr>
              <th className="px-6 py-4 font-medium" style={{ color: 'hsl(var(--text-secondary))' }}>Name</th>
              <th className="px-6 py-4 font-medium" style={{ color: 'hsl(var(--text-secondary))' }}>Custom Fields</th>
              <th className="px-6 py-4 font-medium text-right" style={{ color: 'hsl(var(--text-secondary))' }}>Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[hsl(var(--border-subtle))]">
            {categories.map((cat) => {
              const fields = (cat.custom_fields as unknown as CustomField[]) || []
              return (
                <tr key={cat.id} className="transition-colors hover:bg-white/5" style={{ color: 'hsl(var(--text-primary))' }}>
                  <td className="px-6 py-4 font-medium">{cat.name}</td>
                  <td className="px-6 py-4" style={{ color: 'hsl(var(--text-secondary))' }}>
                    {fields.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {fields.map((f, i) => (
                          <span key={i} className="rounded-md px-2 py-1 text-xs" style={{ background: 'hsl(var(--surface-3))' }}>
                            {f.name} ({f.type})
                          </span>
                        ))}
                      </div>
                    ) : (
                      'None'
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => {
                        setCurrentCategory(cat)
                        setCustomFields((cat.custom_fields as unknown as CustomField[]) || [])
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
            {categories.length === 0 && (
              <tr>
                <td colSpan={3} className="px-6 py-8 text-center text-sm" style={{ color: 'hsl(var(--text-muted))' }}>
                  No categories found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isEditing && currentCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="card w-full max-w-md animate-fade-in-up max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold mb-4" style={{ color: 'hsl(var(--text-primary))' }}>
              {currentCategory.id ? 'Edit Category' : 'New Category'}
            </h3>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium" style={{ color: 'hsl(var(--text-secondary))' }}>Category Name</label>
                <input
                  required
                  value={currentCategory.name || ''}
                  onChange={(e) => setCurrentCategory({ ...currentCategory, name: e.target.value })}
                  className="w-full rounded-lg px-4 py-2.5 text-sm outline-none transition-all"
                  style={{ background: 'hsl(var(--surface-2))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--text-primary))' }}
                  placeholder="e.g. Laptops"
                />
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-medium" style={{ color: 'hsl(var(--text-secondary))' }}>Custom Fields (Optional)</label>
                  <button
                    type="button"
                    onClick={addField}
                    className="text-xs font-medium hover:underline"
                    style={{ color: 'hsl(var(--primary))' }}
                  >
                    + Add Field
                  </button>
                </div>
                {customFields.map((field, index) => (
                  <div key={index} className="flex gap-2 items-center">
                    <input
                      required
                      placeholder="Field Name (e.g. Warranty)"
                      value={field.name}
                      onChange={(e) => updateField(index, { name: e.target.value })}
                      className="flex-1 rounded-lg px-3 py-2 text-sm outline-none"
                      style={{ background: 'hsl(var(--surface-2))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--text-primary))' }}
                    />
                    <select
                      value={field.type}
                      onChange={(e) => updateField(index, { type: e.target.value as any })}
                      className="w-28 rounded-lg px-3 py-2 text-sm outline-none"
                      style={{ background: 'hsl(var(--surface-2))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--text-primary))' }}
                    >
                      <option value="text">Text</option>
                      <option value="number">Number</option>
                      <option value="date">Date</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => removeField(index)}
                      className="p-2 rounded hover:bg-white/10 text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                {customFields.length === 0 && (
                  <p className="text-xs" style={{ color: 'hsl(var(--text-muted))' }}>No custom fields defined.</p>
                )}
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
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
