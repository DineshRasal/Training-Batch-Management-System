import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, BookOpen, Code2, FolderKanban, Mic } from 'lucide-react'
import { trainerAPI } from '../../api'
import Modal from '../../components/ui/Modal'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import { Badge, Select, Spinner } from '../../components/ui'
import toast from 'react-hot-toast'

const typeConfig = {
  TRAINING: { icon: BookOpen, color: 'blue', bg: 'bg-blue-50 dark:bg-blue-900/20', text: 'text-blue-600 dark:text-blue-400' },
  PRACTICAL: { icon: Code2, color: 'green', bg: 'bg-emerald-50 dark:bg-emerald-900/20', text: 'text-emerald-600 dark:text-emerald-400' },
  PROJECT: { icon: FolderKanban, color: 'purple', bg: 'bg-purple-50 dark:bg-purple-900/20', text: 'text-purple-600 dark:text-purple-400' },
  MOCK: { icon: Mic, color: 'yellow', bg: 'bg-amber-50 dark:bg-amber-900/20', text: 'text-amber-600 dark:text-amber-400' },
}

export default function Activities() {
  const [batches, setBatches] = useState([])
  const [activities, setActivities] = useState([])
  const [selectedBatch, setSelectedBatch] = useState('')
  const [loading, setLoading] = useState(false)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ batchId: '', type: 'TRAINING', description: '', date: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    trainerAPI.getAllBatches().then(r => setBatches(r.data)).catch(() => {})
  }, [])

  const loadActivities = async (batchId) => {
    if (!batchId) return
    setLoading(true)
    try {
      const r = await trainerAPI.getActivities(batchId)
      setActivities(r.data)
    } catch { toast.error('Failed to load activities') }
    finally { setLoading(false) }
  }

  const handleBatchChange = (id) => { setSelectedBatch(id); loadActivities(id) }

  const handleAdd = async () => {
    if (!form.batchId || !form.description) { toast.error('Fill all required fields'); return }
    setSaving(true)
    try {
      await trainerAPI.addActivity({ batch: { id: parseInt(form.batchId) }, type: form.type, description: form.description, date: form.date })
      toast.success('Activity added!')
      setModal(false)
      setForm({ batchId: '', type: 'TRAINING', description: '', date: '' })
      if (selectedBatch) loadActivities(selectedBatch)
    } catch { toast.error('Failed') }
    finally { setSaving(false) }
  }

  const grouped = activities.reduce((acc, a) => {
    const d = a.date || 'No Date'
    if (!acc[d]) acc[d] = []
    acc[d].push(a)
    return acc
  }, {})

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Activities</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Timeline of training activities</p>
        </div>
        <Button icon={Plus} onClick={() => setModal(true)}>Add Activity</Button>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-800">
        <Select label="Filter by Batch" value={selectedBatch} onChange={e => handleBatchChange(e.target.value)}>
          <option value="">— Select a batch to view activities —</option>
          {batches.map(b => <option key={b.id} value={b.id}>{b.batchName}</option>)}
        </Select>
      </div>

      {loading ? <div className="py-16"><Spinner /></div> : (
        <div className="space-y-6">
          {!selectedBatch ? (
            <div className="bg-white dark:bg-gray-900 rounded-2xl p-12 text-center border border-gray-100 dark:border-gray-800">
              <p className="text-gray-400">Select a batch to view its activities</p>
            </div>
          ) : Object.keys(grouped).length === 0 ? (
            <div className="bg-white dark:bg-gray-900 rounded-2xl p-12 text-center border border-gray-100 dark:border-gray-800">
              <p className="text-gray-400">No activities yet for this batch</p>
            </div>
          ) : Object.entries(grouped).sort(([a], [b]) => b.localeCompare(a)).map(([date, acts]) => (
            <div key={date}>
              <div className="flex items-center gap-3 mb-3">
                <div className="h-px flex-1 bg-gray-100 dark:bg-gray-800" />
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full">{date}</span>
                <div className="h-px flex-1 bg-gray-100 dark:bg-gray-800" />
              </div>
              <div className="space-y-3">
                {acts.map((a, i) => {
                  const cfg = typeConfig[a.type] || typeConfig.TRAINING
                  const Icon = cfg.icon
                  return (
                    <motion.div key={a.id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                      className="flex items-start gap-4 bg-white dark:bg-gray-900 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-800">
                      <div className={`p-2.5 rounded-xl flex-shrink-0 ${cfg.bg}`}>
                        <Icon size={18} className={cfg.text} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge color={cfg.color}>{a.type}</Badge>
                        </div>
                        <p className="text-sm text-gray-700 dark:text-gray-300">{a.description}</p>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title="Add Activity">
        <div className="space-y-4">
          <Select label="Batch *" value={form.batchId} onChange={e => setForm(f => ({ ...f, batchId: e.target.value }))}>
            <option value="">— Select Batch —</option>
            {batches.map(b => <option key={b.id} value={b.id}>{b.batchName}</option>)}
          </Select>
          <Select label="Activity Type" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
            <option value="TRAINING">Training</option>
            <option value="PRACTICAL">Practical</option>
            <option value="PROJECT">Project</option>
            <option value="MOCK">Mock Interview</option>
          </Select>
          <Input label="Description *" placeholder="Describe the activity..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          <Input label="Date" type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" className="flex-1" onClick={() => setModal(false)}>Cancel</Button>
            <Button className="flex-1" loading={saving} onClick={handleAdd}>Add Activity</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
