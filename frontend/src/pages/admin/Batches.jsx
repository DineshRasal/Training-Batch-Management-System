import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Search, Pencil, Trash2 } from 'lucide-react'
import { adminAPI, trainerAPI } from '../../api'
import Modal from '../../components/ui/Modal'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import { Badge, ProgressBar, Select, Spinner } from '../../components/ui'
import toast from 'react-hot-toast'

const empty = { batchName: '', startDate: '', endDate: '', status: 'ACTIVE', trainerId: '' }

const statusColor = { ACTIVE: 'green', COMPLETED: 'blue', UPCOMING: 'yellow' }

export default function AdminBatches() {
  const [batches, setBatches] = useState([])
  const [trainers, setTrainers] = useState([])
  const [filtered, setFiltered] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)

  const load = () => {
    setLoading(true)
    Promise.all([adminAPI.getBatches(), adminAPI.getUsers()])
      .then(([b, u]) => {
        setBatches(b.data)
        setFiltered(b.data)
        setTrainers(u.data.filter(x => x.role === 'TRAINER'))
      })
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  useEffect(() => {
    const q = search.toLowerCase()
    setFiltered(batches.filter(b => b.batchName?.toLowerCase().includes(q) || b.status?.toLowerCase().includes(q)))
  }, [search, batches])

  const handleSave = async () => {
    if (!form.batchName) { toast.error('Batch name required'); return }
    setSaving(true)
    try {
      const payload = { batchName: form.batchName, startDate: form.startDate, endDate: form.endDate, status: form.status }
      const res = await trainerAPI.createBatch(payload)
      if (form.trainerId) await adminAPI.assignBatch(res.data.id, form.trainerId)
      toast.success('Batch created!')
      setModal(false)
      setForm(empty)
      load()
    } catch { toast.error('Failed to create batch') }
    finally { setSaving(false) }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Batch Management</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{batches.length} total batches</p>
        </div>
        <Button icon={Plus} onClick={() => { setForm(empty); setModal(true) }}>New Batch</Button>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
        <div className="p-4 border-b border-gray-100 dark:border-gray-800">
          <div className="relative max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input placeholder="Search batches..." value={search} onChange={e => setSearch(e.target.value)}
              className="pl-9 pr-4 py-2 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl w-full focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white" />
          </div>
        </div>

        {loading ? <div className="py-16"><Spinner /></div> : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800">
                  {['Batch', 'Trainer', 'Dates', 'Status', 'Progress'].map(h => (
                    <th key={h} className="text-left px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                {filtered.length === 0 ? (
                  <tr><td colSpan={5} className="text-center py-12 text-gray-400 text-sm">No batches found</td></tr>
                ) : filtered.map((b, i) => (
                  <motion.tr key={b.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center text-indigo-600 font-bold text-sm">
                          {b.batchName?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">{b.batchName}</p>
                          <p className="text-xs text-gray-400">ID: {b.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{b.trainer?.name || <span className="text-gray-300">Unassigned</span>}</td>
                    <td className="px-6 py-4 text-xs text-gray-500 dark:text-gray-400">
                      <div>{b.startDate || '—'}</div>
                      <div>{b.endDate || '—'}</div>
                    </td>
                    <td className="px-6 py-4"><Badge color={statusColor[b.status] || 'gray'}>{b.status || 'N/A'}</Badge></td>
                    <td className="px-6 py-4 w-40">
                      <ProgressBar value={b.progressPercentage || 0} color={b.progressPercentage >= 70 ? 'emerald' : 'indigo'} />
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title="Create New Batch">
        <div className="space-y-4">
          <Input label="Batch Name" placeholder="e.g. Java Full Stack - Batch 1" value={form.batchName} onChange={e => setForm(f => ({ ...f, batchName: e.target.value }))} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Start Date" type="date" value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} />
            <Input label="End Date" type="date" value={form.endDate} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} />
          </div>
          <Select label="Status" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
            <option value="ACTIVE">Active</option>
            <option value="UPCOMING">Upcoming</option>
            <option value="COMPLETED">Completed</option>
          </Select>
          <Select label="Assign Trainer" value={form.trainerId} onChange={e => setForm(f => ({ ...f, trainerId: e.target.value }))}>
            <option value="">— Select Trainer —</option>
            {trainers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </Select>
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" className="flex-1" onClick={() => setModal(false)}>Cancel</Button>
            <Button className="flex-1" loading={saving} onClick={handleSave}>Create Batch</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
