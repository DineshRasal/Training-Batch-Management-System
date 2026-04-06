import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Send, Bell, MessageCircle } from 'lucide-react'
import { trainerAPI } from '../api'
import Button from '../components/ui/Button'
import { Select, Spinner } from '../components/ui'
import toast from 'react-hot-toast'

export default function Notifications() {
  const [batches, setBatches] = useState([])
  const [batchId, setBatchId] = useState('')
  const [message, setMessage] = useState('')
  const [history, setHistory] = useState([])
  const [sending, setSending] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    trainerAPI.getAllBatches().then(r => setBatches(r.data)).catch(() => {})
  }, [])

  const handleSend = async () => {
    if (!batchId || !message.trim()) { toast.error('Select a batch and enter a message'); return }
    setSending(true)
    try {
      await trainerAPI.sendNotification(parseInt(batchId), message)
      toast.success('Notification sent!')
      setHistory(h => [{ id: Date.now(), batchId, message, sentDate: new Date().toLocaleDateString(), batchName: batches.find(b => b.id == batchId)?.batchName }, ...h])
      setMessage('')
    } catch { toast.error('Failed to send') }
    finally { setSending(false) }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Notifications</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Send WhatsApp notifications to batch students</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Send Panel */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-green-50 dark:bg-green-900/20 rounded-xl">
              <MessageCircle size={20} className="text-green-600 dark:text-green-400" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900 dark:text-white">Send Notification</h2>
              <p className="text-xs text-gray-400">WhatsApp integration placeholder</p>
            </div>
          </div>

          <div className="space-y-4">
            <Select label="Select Batch" value={batchId} onChange={e => setBatchId(e.target.value)}>
              <option value="">— Choose a batch —</option>
              {batches.map(b => <option key={b.id} value={b.id}>{b.batchName}</option>)}
            </Select>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Message</label>
              <textarea
                rows={5}
                placeholder="Type your notification message here..."
                value={message}
                onChange={e => setMessage(e.target.value)}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              />
              <p className="text-xs text-gray-400 text-right">{message.length} chars</p>
            </div>

            <Button icon={Send} loading={sending} onClick={handleSend} className="w-full justify-center">
              Send Notification
            </Button>
          </div>
        </motion.div>

        {/* History */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3 p-6 border-b border-gray-100 dark:border-gray-800">
            <div className="p-2.5 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl">
              <Bell size={20} className="text-indigo-600 dark:text-indigo-400" />
            </div>
            <h2 className="font-semibold text-gray-900 dark:text-white">Notification History</h2>
          </div>
          <div className="divide-y divide-gray-50 dark:divide-gray-800 max-h-96 overflow-y-auto scrollbar-hide">
            {history.length === 0 ? (
              <div className="py-12 text-center">
                <Bell size={32} className="text-gray-200 dark:text-gray-700 mx-auto mb-3" />
                <p className="text-sm text-gray-400">No notifications sent yet</p>
              </div>
            ) : history.map(n => (
              <motion.div key={n.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
                className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{n.batchName}</span>
                  <span className="text-xs text-gray-400 flex-shrink-0">{n.sentDate}</span>
                </div>
                <p className="text-sm text-gray-700 dark:text-gray-300 line-clamp-2">{n.message}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
