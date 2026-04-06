import { useState } from 'react'
import { motion } from 'framer-motion'
import { User, Lock, Save } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import toast from 'react-hot-toast'

export default function Profile() {
  const { user } = useAuth()
  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '' })
  const [pwd, setPwd] = useState({ current: '', newPwd: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const handleProfileSave = async () => {
    if (!profile.name) { toast.error('Name required'); return }
    setSaving(true)
    await new Promise(r => setTimeout(r, 800))
    toast.success('Profile updated!')
    setSaving(false)
  }

  const handlePwdSave = async () => {
    const e = {}
    if (!pwd.current) e.current = 'Required'
    if (!pwd.newPwd || pwd.newPwd.length < 6) e.newPwd = 'Min 6 characters'
    if (pwd.newPwd !== pwd.confirm) e.confirm = 'Passwords do not match'
    setErrors(e)
    if (Object.keys(e).length) return
    setSaving(true)
    await new Promise(r => setTimeout(r, 800))
    toast.success('Password changed!')
    setPwd({ current: '', newPwd: '', confirm: '' })
    setSaving(false)
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Profile</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Manage your account settings</p>
      </div>

      {/* Avatar */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center text-white text-3xl font-bold">
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white capitalize">{user?.name}</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm">{user?.email}</p>
            <span className="inline-flex items-center mt-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400">
              {user?.role}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Profile Info */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl">
            <User size={18} className="text-indigo-600 dark:text-indigo-400" />
          </div>
          <h2 className="font-semibold text-gray-900 dark:text-white">Personal Information</h2>
        </div>
        <div className="space-y-4">
          <Input label="Full Name" value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} />
          <Input label="Email" type="email" value={profile.email} onChange={e => setProfile(p => ({ ...p, email: e.target.value }))} />
          <Button icon={Save} loading={saving} onClick={handleProfileSave}>Save Changes</Button>
        </div>
      </motion.div>

      {/* Change Password */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
            <Lock size={18} className="text-amber-600 dark:text-amber-400" />
          </div>
          <h2 className="font-semibold text-gray-900 dark:text-white">Change Password</h2>
        </div>
        <div className="space-y-4">
          <Input label="Current Password" type="password" placeholder="••••••••" value={pwd.current} onChange={e => setPwd(p => ({ ...p, current: e.target.value }))} error={errors.current} />
          <Input label="New Password" type="password" placeholder="••••••••" value={pwd.newPwd} onChange={e => setPwd(p => ({ ...p, newPwd: e.target.value }))} error={errors.newPwd} />
          <Input label="Confirm New Password" type="password" placeholder="••••••••" value={pwd.confirm} onChange={e => setPwd(p => ({ ...p, confirm: e.target.value }))} error={errors.confirm} />
          <Button icon={Lock} variant="secondary" loading={saving} onClick={handlePwdSave}>Update Password</Button>
        </div>
      </motion.div>
    </div>
  )
}
