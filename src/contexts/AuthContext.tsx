import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react'
import type { User, Session } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/lib/database.types'

type Employee = Database['public']['Tables']['employees']['Row']
type EmployeeRole = Employee['role']

interface AuthContextValue {
  user: User | null
  session: Session | null
  employee: Employee | null
  role: EmployeeRole | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<{ error: string | null }>
  signUp: (name: string, email: string, password: string) => Promise<{ error: string | null }>
  signOut: () => Promise<void>
  refreshEmployee: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [employee, setEmployee] = useState<Employee | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchEmployee = useCallback(async (authUserId: string) => {
    const { data, error } = await supabase
      .from('employees')
      .select('*')
      .eq('auth_user_id', authUserId)
      .single()
    if (!error && data) setEmployee(data)
    else setEmployee(null)
  }, [])

  const refreshEmployee = useCallback(async () => {
    if (user) await fetchEmployee(user.id)
  }, [user, fetchEmployee])

  useEffect(() => {
    // Initial session load
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      if (session?.user) {
        fetchEmployee(session.user.id).finally(() => setLoading(false))
      } else {
        setLoading(false)
      }
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setSession(session)
        setUser(session?.user ?? null)
        if (session?.user) {
          await fetchEmployee(session.user.id)
        } else {
          setEmployee(null)
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [fetchEmployee])

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return { error: error.message }
    return { error: null }
  }

  const signUp = async (name: string, email: string, password: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name }, // passed to handle_new_user trigger as raw_user_meta_data->>'name'
      },
    })
    if (error) return { error: error.message }
    return { error: null }
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    setEmployee(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        employee,
        role: employee?.role ?? null,
        loading,
        signIn,
        signUp,
        signOut,
        refreshEmployee,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>')
  return ctx
}

/** Convenience hook — throws if called outside auth */
export function useEmployee(): Employee {
  const { employee } = useAuth()
  if (!employee) throw new Error('No authenticated employee')
  return employee
}
