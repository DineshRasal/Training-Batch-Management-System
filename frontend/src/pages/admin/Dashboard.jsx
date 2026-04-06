import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { BookOpen, CheckCircle, Users, TrendingUp } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { adminAPI } from '../../api'
import { StatCard, ProgressBar, Spinner } from '../../components/ui'
import { Badge } from '../../components/ui'
import toast from 'react-hot-toast'

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444']

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [progress, setProgress] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([adminAPI.getDashboard(), adminAPI.getBatchProgress()])
      .then(([s, p]) => { setStats(s.data); setProgress(p.data) })
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex items-center justify-center h-64"><Spinner size="lg" /></div>

  const barData = progress.map(b => ({ name: b.batchName?.slice(0, 12), progress: Math.round(b.progress) }))
  const pieData = [
    { name: 'Active', value: stats?.activeBatches || 0 },
    { name: 'Completed', value: stats?.completedBatches || 0 },
    { name: 'Others', value: Math.max(0, (stats?.totalBatches || 0) - (stats?.activeBatches || 0) - (stats?.completedBatches || 0)) },
  ]

  const statusColor = (s) => s === 'Near Completion' ? 'green' : s === 'In Progress' ? 'blue' : 'gray'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Overview of your training system</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Batches" value={stats?.totalBatches ?? 0} icon={BookOpen} color="indigo" />
        <StatCard title="Active Batches" value={stats?.activeBatches ?? 0} icon={TrendingUp} color="emerald" />
        <StatCard title="Completed" value={stats?.completedBatches ?? 0} icon={CheckCircle} color="purple" />
        <StatCard title="Total Users" value={stats?.totalTrainers ?? 0} icon={Users} color="amber" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Batch Progress Overview</h2>
          {barData.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-gray-400 text-sm">No batch data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData} barSize={32}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => [`${v}%`, 'Progress']} />
                <Bar dataKey="progress" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Batch Status</h2>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="value">
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Legend iconType="circle" iconSize={8} />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Batch Progress Table */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
        <div className="p-6 border-b border-gray-100 dark:border-gray-800">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">Batch Progress Details</h2>
        </div>
        <div className="divide-y divide-gray-50 dark:divide-gray-800">
          {progress.length === 0 ? (
            <p className="text-center text-gray-400 text-sm py-10">No batches found</p>
          ) : progress.map((b, i) => (
            <div key={i} className="flex items-center gap-4 px-6 py-4">
              <div className="w-9 h-9 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center text-indigo-600 font-bold text-sm flex-shrink-0">
                {b.batchName?.[0]?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1.5">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{b.batchName}</p>
                  <Badge color={statusColor(b.status)}>{b.status}</Badge>
                </div>
                <ProgressBar value={b.progress} color={b.progress >= 70 ? 'emerald' : b.progress >= 30 ? 'indigo' : 'amber'} />
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
