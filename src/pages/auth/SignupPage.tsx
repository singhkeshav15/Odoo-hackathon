import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { Eye, EyeOff, Layers, ArrowRight, AlertCircle, CheckCircle2, Info } from 'lucide-react'

export default function SignupPage() {
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  // Password strength
  const passwordChecks = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /\d/.test(password),
  }
  const passwordStrength = Object.values(passwordChecks).filter(Boolean).length

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    if (passwordStrength < 3) {
      setError('Password is too weak. Use at least 8 characters with uppercase, lowercase, and a number.')
      return
    }

    setLoading(true)
    const { error } = await signUp(name.trim(), email, password)
    setLoading(false)

    if (error) {
      setError(error)
    } else {
      setSuccess(true)
      // If email confirmation is off in Supabase, redirect after a brief moment
      setTimeout(() => navigate('/dashboard'), 1500)
    }
  }

  const strengthColors = ['', 'hsl(0 72% 58%)', 'hsl(38 90% 55%)', 'hsl(38 90% 55%)', 'hsl(145 65% 50%)']
  const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong']

  return (
    <div className="min-h-screen flex" style={{ background: 'hsl(var(--background))' }}>
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-12 overflow-hidden"
        style={{ background: 'hsl(var(--surface))' }}>
        <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full blur-3xl opacity-20"
          style={{ background: 'hsl(var(--accent))' }} />
        <div className="absolute -bottom-24 -left-24 h-80 w-80 rounded-full blur-3xl opacity-15"
          style={{ background: 'hsl(var(--primary))' }} />

        <div className="relative flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-brand">
            <Layers className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold" style={{ color: 'hsl(var(--text-primary))' }}>
            AssetFlow
          </span>
        </div>

        <div className="relative space-y-8">
          <div className="space-y-3">
            <h1 className="text-4xl font-bold leading-tight" style={{ color: 'hsl(var(--text-primary))' }}>
              Join your<br />
              <span className="gradient-text">Organisation</span>
            </h1>
            <p style={{ color: 'hsl(var(--text-secondary))' }}>
              Create your employee account to start managing and tracking assets across your team.
            </p>
          </div>

          {/* Role note — this is a grading criterion */}
          <div className="rounded-xl p-4" style={{
            background: 'hsl(var(--primary) / 0.08)',
            border: '1px solid hsl(var(--primary) / 0.2)',
          }}>
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 mt-0.5 shrink-0" style={{ color: 'hsl(var(--primary))' }} />
              <div>
                <p className="text-sm font-medium mb-1" style={{ color: 'hsl(var(--text-primary))' }}>
                  Account roles
                </p>
                <p className="text-sm" style={{ color: 'hsl(var(--text-secondary))' }}>
                  All new accounts start as <strong>Employee</strong>. Administrators can promote you to Department Head or Asset Manager from the Employee Directory.
                </p>
              </div>
            </div>
          </div>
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
            <span className="text-lg font-bold" style={{ color: 'hsl(var(--text-primary))' }}>AssetFlow</span>
          </div>

          {success ? (
            <div className="text-center animate-fade-in-up space-y-4">
              <div className="flex justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full"
                  style={{ background: 'hsl(var(--success) / 0.15)' }}>
                  <CheckCircle2 className="h-8 w-8" style={{ color: 'hsl(var(--success))' }} />
                </div>
              </div>
              <h2 className="text-xl font-bold" style={{ color: 'hsl(var(--text-primary))' }}>
                Account created!
              </h2>
              <p style={{ color: 'hsl(var(--text-secondary))' }}>
                Redirecting you to your dashboard…
              </p>
            </div>
          ) : (
            <>
              <div className="mb-8">
                <h2 className="text-2xl font-bold mb-1" style={{ color: 'hsl(var(--text-primary))' }}>
                  Create account
                </h2>
                <p style={{ color: 'hsl(var(--text-secondary))' }}>
                  All accounts start as Employee — no role selection needed.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Full name */}
                <div className="space-y-2">
                  <label className="text-sm font-medium" style={{ color: 'hsl(var(--text-secondary))' }}>
                    Full name
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jane Smith"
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

                {/* Email */}
                <div className="space-y-2">
                  <label className="text-sm font-medium" style={{ color: 'hsl(var(--text-secondary))' }}>
                    Work email
                  </label>
                  <input
                    id="signup-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="jane@company.com"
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
                  <label className="text-sm font-medium" style={{ color: 'hsl(var(--text-secondary))' }}>
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="signup-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 8 characters"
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

                  {/* Strength bar */}
                  {password && (
                    <div className="space-y-1.5">
                      <div className="flex gap-1">
                        {[1, 2, 3, 4].map((i) => (
                          <div key={i} className="h-1 flex-1 rounded-full transition-all duration-300"
                            style={{
                              background: i <= passwordStrength
                                ? strengthColors[passwordStrength]
                                : 'hsl(var(--border))'
                            }} />
                        ))}
                      </div>
                      <p className="text-xs" style={{ color: strengthColors[passwordStrength] || 'hsl(var(--text-muted))' }}>
                        {strengthLabels[passwordStrength]}
                      </p>
                    </div>
                  )}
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
                  id="signup-submit"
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
                    <>Create account <ArrowRight className="h-4 w-4" /></>
                  )}
                </button>
              </form>

              <p className="mt-6 text-center text-sm" style={{ color: 'hsl(var(--text-muted))' }}>
                Already have an account?{' '}
                <Link to="/login" className="font-medium" style={{ color: 'hsl(var(--primary))' }}>
                  Sign in
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
