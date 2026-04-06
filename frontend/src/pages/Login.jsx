import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, EyeOff, Mail, Lock, User, GraduationCap, LogIn, UserPlus } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { authAPI } from '../api'
import toast from 'react-hot-toast'

const loginEmpty = { email: '', password: '', remember: false }
const registerEmpty = { name: '', email: '', password: '', confirmPassword: '', role: 'TRAINER' }

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [tab, setTab] = useState('login') // 'login' | 'register'
  const [showPwd, setShowPwd] = useState(false)
  const [showConfirmPwd, setShowConfirmPwd] = useState(false)
  const [loading, setLoading] = useState(false)

  const [loginForm, setLoginForm] = useState(loginEmpty)
  const [registerForm, setRegisterForm] = useState(registerEmpty)
  const [errors, setErrors] = useState({})

  // ── Validation ──────────────────────────────────────────────
  const validateLogin = () => {
    const e = {}
    if (!loginForm.email) e.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(loginForm.email)) e.email = 'Enter a valid email'
    if (!loginForm.password) e.password = 'Password is required'
    else if (loginForm.password.length < 4) e.password = 'Minimum 4 characters'
    setErrors(e)
    return !Object.keys(e).length
  }

  const validateRegister = () => {
    const e = {}
    if (!registerForm.name.trim()) e.name = 'Full name is required'
    if (!registerForm.email) e.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(registerForm.email)) e.email = 'Enter a valid email'
    if (!registerForm.password) e.password = 'Password is required'
    else if (registerForm.password.length < 6) e.password = 'Minimum 6 characters'
    if (!registerForm.confirmPassword) e.confirmPassword = 'Please confirm your password'
    else if (registerForm.password !== registerForm.confirmPassword) e.confirmPassword = 'Passwords do not match'
    setErrors(e)
    return !Object.keys(e).length
  }

  // ── Handlers ────────────────────────────────────────────────
  const handleLogin = async (e) => {
    e.preventDefault()
    if (!validateLogin()) return
    setLoading(true)
    try {
      const role = await login(loginForm.email, loginForm.password)
      toast.success('Welcome back! 👋')
      navigate(role === 'ADMIN' ? '/admin' : '/trainer')
    } catch {
      toast.error('Invalid email or password')
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    if (!validateRegister()) return
    setLoading(true)
    try {
      await authAPI.register({
        name: registerForm.name,
        email: registerForm.email,
        password: registerForm.password,
        role: registerForm.role,
      })
      toast.success('Account created! Please sign in.')
      setTab('login')
      setLoginForm({ ...loginEmpty, email: registerForm.email })
      setRegisterForm(registerEmpty)
      setErrors({})
    } catch (err) {
      const msg = err?.response?.data?.message || 'Registration failed. Email may already be in use.'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const switchTab = (t) => {
    setTab(t)
    setErrors({})
    setShowPwd(false)
    setShowConfirmPwd(false)
  }

  // ── Shared field component ───────────────────────────────────
  const Field = ({ label, icon: Icon, error, children }) => (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
      <div className="relative">{children}</div>
      <AnimatePresence>
        {error && (
          <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="text-xs text-red-500 flex items-center gap-1">
            <span>⚠</span> {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )

  const inputCls = (hasError) =>
    `w-full pl-10 pr-4 py-3 rounded-xl border text-sm bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition ${hasError ? 'border-red-400 bg-red-50 dark:bg-red-900/10' : 'border-gray-200 dark:border-gray-700'}`

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-0 bg-white dark:bg-gray-900 rounded-3xl shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-800">

        {/* ── Left Panel ── */}
        <div className="hidden md:flex flex-col items-center justify-center bg-gradient-to-br from-indigo-600 to-purple-700 p-12 text-white">
          <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.6 }} className="text-center">
            <div className="w-20 h-20 bg-white/20 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <GraduationCap size={40} className="text-white" />
            </div>
            <h1 className="text-3xl font-bold mb-3">Training Batch<br />Management</h1>
            <p className="text-indigo-200 text-sm leading-relaxed">
              Manage batches, track progress, and empower trainers with a unified platform.
            </p>
            <div className="mt-10 grid grid-cols-3 gap-4 text-center">
              {[['Batches', '50+'], ['Trainers', '20+'], ['Students', '500+']].map(([label, val]) => (
                <div key={label} className="bg-white/10 rounded-2xl p-3">
                  <p className="text-xl font-bold">{val}</p>
                  <p className="text-xs text-indigo-200">{label}</p>
                </div>
              ))}
            </div>

            {/* Dynamic hint based on active tab */}
            <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              className="mt-8 bg-white/10 rounded-2xl p-4 text-sm text-indigo-100">
              {tab === 'login'
                ? '👋 Welcome back! Sign in to access your dashboard.'
                : '🚀 Create your account and get started in seconds.'}
            </motion.div>
          </motion.div>
        </div>

        {/* ── Right Panel ── */}
        <div className="flex flex-col justify-center p-8 md:p-10">

          {/* Tab Toggle */}
          <div className="flex bg-gray-100 dark:bg-gray-800 rounded-2xl p-1 mb-8">
            {[
              { key: 'login', label: 'Sign In', icon: LogIn },
              { key: 'register', label: 'Register', icon: UserPlus },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => switchTab(key)}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  tab === key
                    ? 'bg-white dark:bg-gray-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                }`}
              >
                <Icon size={15} />
                {label}
              </button>
            ))}
          </div>

          {/* ── LOGIN FORM ── */}
          <AnimatePresence mode="wait">
            {tab === 'login' && (
              <motion.div key="login"
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.25 }}>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Welcome back</h2>
                  <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Sign in to your account to continue</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-4">
                  <Field label="Email Address" error={errors.email}>
                    <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="email" placeholder="you@example.com" value={loginForm.email}
                      onChange={e => setLoginForm(f => ({ ...f, email: e.target.value }))}
                      className={inputCls(errors.email)} />
                  </Field>

                  <Field label="Password" error={errors.password}>
                    <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type={showPwd ? 'text' : 'password'} placeholder="••••••••" value={loginForm.password}
                      onChange={e => setLoginForm(f => ({ ...f, password: e.target.value }))}
                      className={`${inputCls(errors.password)} pr-12`} />
                    <button type="button" onClick={() => setShowPwd(s => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-indigo-500 transition-colors">
                      {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </Field>

                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={loginForm.remember}
                        onChange={e => setLoginForm(f => ({ ...f, remember: e.target.checked }))}
                        className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">Remember me</span>
                    </label>
                  </div>

                  <motion.button type="submit" whileTap={{ scale: 0.98 }} disabled={loading}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-colors disabled:opacity-60 flex items-center justify-center gap-2 mt-2">
                    {loading
                      ? <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" /></svg>
                      : <><LogIn size={16} /> Sign In</>}
                  </motion.button>
                </form>

                <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
                  Don't have an account?{' '}
                  <button onClick={() => switchTab('register')} className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">
                    Create one
                  </button>
                </p>

                <p className="text-center text-xs text-gray-300 dark:text-gray-700 mt-4">
                  Demo: admin@training.com / admin123
                </p>
              </motion.div>
            )}

            {/* ── REGISTER FORM ── */}
            {tab === 'register' && (
              <motion.div key="register"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Create account</h2>
                  <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Fill in your details to get started</p>
                </div>

                <form onSubmit={handleRegister} className="space-y-4">
                  <Field label="Full Name" error={errors.name}>
                    <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="text" placeholder="John Doe" value={registerForm.name}
                      onChange={e => setRegisterForm(f => ({ ...f, name: e.target.value }))}
                      className={inputCls(errors.name)} />
                  </Field>

                  <Field label="Email Address" error={errors.email}>
                    <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="email" placeholder="you@example.com" value={registerForm.email}
                      onChange={e => setRegisterForm(f => ({ ...f, email: e.target.value }))}
                      className={inputCls(errors.email)} />
                  </Field>

                  <Field label="Password" error={errors.password}>
                    <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type={showPwd ? 'text' : 'password'} placeholder="Min 6 characters" value={registerForm.password}
                      onChange={e => setRegisterForm(f => ({ ...f, password: e.target.value }))}
                      className={`${inputCls(errors.password)} pr-12`} />
                    <button type="button" onClick={() => setShowPwd(s => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-indigo-500 transition-colors">
                      {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </Field>

                  <Field label="Confirm Password" error={errors.confirmPassword}>
                    <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type={showConfirmPwd ? 'text' : 'password'} placeholder="Re-enter password" value={registerForm.confirmPassword}
                      onChange={e => setRegisterForm(f => ({ ...f, confirmPassword: e.target.value }))}
                      className={`${inputCls(errors.confirmPassword)} pr-12`} />
                    <button type="button" onClick={() => setShowConfirmPwd(s => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-indigo-500 transition-colors">
                      {showConfirmPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </Field>

                  {/* Role selector */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Register as</label>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { value: 'TRAINER', label: 'Trainer', desc: 'Manage batches & activities' },
                        { value: 'ADMIN', label: 'Admin', desc: 'Full system access' },
                      ].map(({ value, label, desc }) => (
                        <button key={value} type="button" onClick={() => setRegisterForm(f => ({ ...f, role: value }))}
                          className={`p-3 rounded-xl border-2 text-left transition-all ${
                            registerForm.role === value
                              ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                              : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                          }`}>
                          <p className={`text-sm font-semibold ${registerForm.role === value ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-700 dark:text-gray-300'}`}>{label}</p>
                          <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <motion.button type="submit" whileTap={{ scale: 0.98 }} disabled={loading}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-colors disabled:opacity-60 flex items-center justify-center gap-2 mt-2">
                    {loading
                      ? <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" /></svg>
                      : <><UserPlus size={16} /> Create Account</>}
                  </motion.button>
                </form>

                <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
                  Already have an account?{' '}
                  <button onClick={() => switchTab('login')} className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">
                    Sign in
                  </button>
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
