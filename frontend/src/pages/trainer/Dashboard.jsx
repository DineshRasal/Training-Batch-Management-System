import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { BookOpen, CheckCircle, Clock, TrendingUp } from 'lucide-react'
import { trainerAPI } from '../../api'
import { StatCard, ProgressBar, Badge, Spinner } from '../../components/ui'
import toast from 'react-hot-toast'

const statusColor = { ACTIVE: 'green', COMPLETED: 'blue', UPCOMING: 'yellow' }

export default function TrainerDashboard() {
  const [batches, setBatches] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    trainerAPI.getAllBatches()
      .then(r => setBatches(r.data))
      .catch(() => toast.error('Failed to load batches'))
      .finally(() => setLoading(false))
  }, [])

  const active = batches.filter(b => b.status === 'ACTIVE').length
  const completed = batches.filter(b => b.status === 'COMPLETED').length
  const avgProgress = batches.length ? Math.round(batches.reduce((s, b) => s + (b.progressPercentage || 0), 0) / batches.length) : 0

  if (loading) return <div className="flex items-center justify-center h-64"><Spinner size="lg" /></div>

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Trainer Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Your assigned batches and progress</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Batches" value={batches.length} icon={BookOpen} color="indigo" />
        <StatCard title="Active Batches" value={active} icon={TrendingUp} color="emerald" />
        <StatCard title="Completed" value={completed} icon={CheckCircle} color="purple" />
        <StatCard title="Avg Progress" value={`${avgProgress}%`} icon={Clock} color="amber" />
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
        <div className="p-6 border-b border-gray-100 dark:border-gray-800">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">All Batches</h2>
        </div>
        <div className="divide-y divide-gray-50 dark:divide-gray-800">
          {batches.length === 0 ? (
            <p className="text-center text-gray-400 text-sm py-12">No batches found</p>
          ) : batches.map((b, i) => (
            <motion.div key={b.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
              className="flex items-center gap-4 px-6 py-4">
              <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center text-indigo-600 font-bold flex-shrink-0">
                {b.batchName?.[0]?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{b.batchName}</p>
                    <p className="text-xs text-gray-400">{b.startDate} → {b.endDate}</p>
                  </div>
                  <Badge color={statusColor[b.status] || 'gray'}>{b.status || 'N/A'}</Badge>
                </div>
                <ProgressBar value={b.progressPercentage || 0} color={b.progressPercentage >= 70 ? 'emerald' : 'indigo'} />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
