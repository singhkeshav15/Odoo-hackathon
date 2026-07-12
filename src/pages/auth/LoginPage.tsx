import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { Eye, EyeOff, Layers, ArrowRight, AlertCircle } from 'lucide-react'

export default function LoginPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const { error } = await signIn(email, password)
    setLoading(false)
    if (error) {
      setError(error)
    } else {
      navigate(from, { replace: true })
    }
  }

  return (
    <div className="min-h-screen flex" style={{ background: 'hsl(var(--background))' }}>
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-12 overflow-hidden"
        style={{ background: 'hsl(var(--surface))' }}>
        {/* Decorative blobs */}
        <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full blur-3xl opacity-20"
          style={{ background: 'hsl(var(--primary))' }} />
        <div className="absolute -bottom-24 -right-24 h-80 w-80 rounded-full blur-3xl opacity-15"
          style={{ background: 'hsl(var(--accent))' }} />

        <div className="relative flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-brand">
            <Layers className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold" style={{ color: 'hsl(var(--text-primary))' }}>
            AssetFlow
          </span>
        </div>

        <div className="relative space-y-6">
          <div className="space-y-2">
            <h1 className="text-4xl font-bold leading-tight" style={{ color: 'hsl(var(--text-primary))' }}>
              Enterprise Asset<br />
              <span className="gradient-text">Management</span>
            </h1>
            <p className="text-lg" style={{ color: 'hsl(var(--text-secondary))' }}>
              Track, allocate, and audit every asset<br />across your organisation — in real time.
            </p>
          </div>

          {/* Feature bullets */}
          {[
            'Concurrent-safe allocations via DB constraints',
            'Full allocation history, never overwritten',
            'Role-based access for every team member',
            'Conflict-free resource booking with tstzrange',
          ].map((f) => (
            <div key={f} className="flex items-center gap-3">
              <div className="h-1.5 w-1.5 rounded-full" style={{ background: 'hsl(var(--primary))' }} />
              <span className="text-sm" style={{ color: 'hsl(var(--text-secondary))' }}>{f}</span>
            </div>
          ))}
        </div>

        <p className="relative text-xs" style={{ color: 'hsl(var(--text-muted))' }}>
          © 2026 AssetFlow. Built for enterprise.
        </p>
      </div>

      {/* Right panel — form */}
      <div className="flex w-full lg:w-1/2 items-center justify-center p-8">
        <div className="w-full max-w-md animate-fade-in-up">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-10 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl gradient-brand">
              <Layers className="h-4 w-4 text-white" />
            </div>
            <span className="text-lg font-bold" style={{ color: 'hsl(var(--text-primary))' }}>
              AssetFlow
            </span>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-1" style={{ color: 'hsl(var(--text-primary))' }}>
              Welcome back
            </h2>
            <p style={{ color: 'hsl(var(--text-secondary))' }}>
              Sign in to your account to continue
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div className="space-y-2">
              <label className="text-sm font-medium" style={{ color: 'hsl(var(--text-secondary))' }}>
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full rounded-lg px-4 py-3 text-sm outline-none transition-all duration-200"
                style={{
                  background: 'hsl(var(--surface))',
                  border: '1px solid hsl(var(--border))',
                  color: 'hsl(var(--text-primary))',
                }}
                onFocus={(e) => { e.target.style.borderColor = 'hsl(var(--primary))'; e.target.style.boxShadow = '0 0 0 3px hsl(var(--primary) / 0.12)' }}
                onBlur={(e) => { e.target.style.borderColor = 'hsl(var(--border))'; e.target.style.boxShadow = 'none' }}
              />
            </div>

            {/* Password */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium" style={{ color: 'hsl(var(--text-secondary))' }}>
                  Password
                </label>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg px-4 py-3 pr-11 text-sm outline-none transition-all duration-200"
                  style={{
                    background: 'hsl(var(--surface))',
                    border: '1px solid hsl(var(--border))',
                    color: 'hsl(var(--text-primary))',
                  }}
                  onFocus={(e) => { e.target.style.borderColor = 'hsl(var(--primary))'; e.target.style.boxShadow = '0 0 0 3px hsl(var(--primary) / 0.12)' }}
                  onBlur={(e) => { e.target.style.borderColor = 'hsl(var(--border))'; e.target.style.boxShadow = 'none' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded transition-colors"
                  style={{ color: 'hsl(var(--text-muted))' }}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-start gap-2.5 rounded-lg p-3"
                style={{ background: 'hsl(var(--danger) / 0.1)', border: '1px solid hsl(var(--danger) / 0.25)', color: 'hsl(var(--danger))' }}>
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                <p className="text-sm">{error}</p>
              </div>
            )}

            {/* Submit */}
            <button
              id="login-submit"
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
              style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))' }}
              onMouseEnter={(e) => { if (!loading) (e.target as HTMLButtonElement).style.background = 'hsl(var(--primary-hover))' }}
              onMouseLeave={(e) => { (e.target as HTMLButtonElement).style.background = 'hsl(var(--primary))' }}
            >
              {loading ? (
                <div className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              ) : (
                <>Sign in <ArrowRight className="h-4 w-4" /></>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm" style={{ color: 'hsl(var(--text-muted))' }}>
            Don't have an account?{' '}
            <Link to="/signup" className="font-medium transition-colors"
              style={{ color: 'hsl(var(--primary))' }}>
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
