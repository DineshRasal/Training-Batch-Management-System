import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, ChevronDown, ChevronUp, CheckCircle2, Circle } from 'lucide-react'
import { trainerAPI } from '../../api'
import Modal from '../../components/ui/Modal'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import { Badge, ProgressBar, Select, Spinner } from '../../components/ui'
import toast from 'react-hot-toast'

const statusColor = { ACTIVE: 'green', COMPLETED: 'blue', UPCOMING: 'yellow' }

export default function TrainerBatches() {
  const [batches, setBatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState(null)
  const [topics, setTopics] = useState({})
  const [batchModal, setBatchModal] = useState(false)
  const [topicModal, setTopicModal] = useState(false)
  const [selectedBatch, setSelectedBatch] = useState(null)
  const [batchForm, setBatchForm] = useState({ batchName: '', startDate: '', endDate: '', status: 'ACTIVE' })
  const [topicForm, setTopicForm] = useState({ topicName: '', description: '' })
  const [saving, setSaving] = useState(false)

  const load = () => {
    setLoading(true)
    trainerAPI.getAllBatches()
      .then(r => setBatches(r.data))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const toggleExpand = async (id) => {
    if (expanded === id) { setExpanded(null); return }
    setExpanded(id)
    if (!topics[id]) {
      try {
        const r = await trainerAPI.getTopics(id)
        setTopics(t => ({ ...t, [id]: r.data }))
      } catch { toast.error('Failed to load topics') }
    }
  }

  const handleCreateBatch = async () => {
    if (!batchForm.batchName) { toast.error('Batch name required'); return }
    setSaving(true)
    try {
      await trainerAPI.createBatch(batchForm)
      toast.success('Batch created!')
      setBatchModal(false)
      setBatchForm({ batchName: '', startDate: '', endDate: '', status: 'ACTIVE' })
      load()
    } catch { toast.error('Failed') }
    finally { setSaving(false) }
  }

  const handleAddTopic = async () => {
    if (!topicForm.topicName) { toast.error('Topic name required'); return }
    setSaving(true)
    try {
      await trainerAPI.addTopic({ ...topicForm, batch: { id: selectedBatch }, completed: false })
      toast.success('Topic added!')
      setTopicModal(false)
      setTopicForm({ topicName: '', description: '' })
      const r = await trainerAPI.getTopics(selectedBatch)
      setTopics(t => ({ ...t, [selectedBatch]: r.data }))
      load()
    } catch { toast.error('Failed') }
    finally { setSaving(false) }
  }

  const handleComplete = async (topicId, batchId) => {
    try {
      await trainerAPI.completeTopic(topicId)
      toast.success('Topic completed!')
      const r = await trainerAPI.getTopics(batchId)
      setTopics(t => ({ ...t, [batchId]: r.data }))
      load()
    } catch { toast.error('Failed') }
  }

  if (loading) return <div className="flex items-center justify-center h-64"><Spinner size="lg" /></div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Batches</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{batches.length} batches</p>
        </div>
        <Button icon={Plus} onClick={() => setBatchModal(true)}>New Batch</Button>
      </div>

      <div className="space-y-3">
        {batches.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-12 text-center border border-gray-100 dark:border-gray-800">
            <p className="text-gray-400">No batches yet. Create your first batch!</p>
          </div>
        ) : batches.map(b => (
          <motion.div key={b.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
            <div className="flex items-center gap-4 p-5 cursor-pointer" onClick={() => toggleExpand(b.id)}>
              <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center text-indigo-600 font-bold flex-shrink-0">
                {b.batchName?.[0]?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1.5">
                  <p className="font-semibold text-gray-900 dark:text-white">{b.batchName}</p>
                  <Badge color={statusColor[b.status] || 'gray'}>{b.status}</Badge>
                </div>
                <ProgressBar value={b.progressPercentage || 0} color={b.progressPercentage >= 70 ? 'emerald' : 'indigo'} />
              </div>
              <div className="flex items-center gap-3">
                <Button size="sm" variant="secondary" icon={Plus} onClick={e => { e.stopPropagation(); setSelectedBatch(b.id); setTopicModal(true) }}>Topic</Button>
                {expanded === b.id ? <ChevronUp size={18} className="text-gray-400" /> : <ChevronDown size={18} className="text-gray-400" />}
              </div>
            </div>

            <AnimatePresence>
              {expanded === b.id && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                  className="border-t border-gray-100 dark:border-gray-800 overflow-hidden">
                  <div className="p-5 space-y-2">
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Syllabus Topics</p>
                    {!topics[b.id] ? (
                      <Spinner size="sm" />
                    ) : topics[b.id].length === 0 ? (
                      <p className="text-sm text-gray-400">No topics yet. Add your first topic!</p>
                    ) : topics[b.id].map(t => (
                      <motion.div key={t.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                        className={`flex items-center gap-3 p-3 rounded-xl transition-colors ${t.completed ? 'bg-emerald-50 dark:bg-emerald-900/10' : 'bg-gray-50 dark:bg-gray-800'}`}>
                        <button onClick={() => !t.completed && handleComplete(t.id, b.id)} disabled={t.completed}
                          className={`flex-shrink-0 transition-colors ${t.completed ? 'text-emerald-500 cursor-default' : 'text-gray-300 hover:text-indigo-500'}`}>
                          {t.completed ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                        </button>
                        <div className="flex-1">
                          <p className={`text-sm font-medium ${t.completed ? 'line-through text-gray-400' : 'text-gray-900 dark:text-white'}`}>{t.topicName}</p>
                          {t.description && <p className="text-xs text-gray-400">{t.description}</p>}
                        </div>
                        {t.completed && t.completionDate && (
                          <span className="text-xs text-emerald-600 dark:text-emerald-400">{t.completionDate}</span>
                        )}
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>

      <Modal open={batchModal} onClose={() => setBatchModal(false)} title="Create New Batch">
        <div className="space-y-4">
          <Input label="Batch Name" placeholder="e.g. React Advanced - Batch 3" value={batchForm.batchName} onChange={e => setBatchForm(f => ({ ...f, batchName: e.target.value }))} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Start Date" type="date" value={batchForm.startDate} onChange={e => setBatchForm(f => ({ ...f, startDate: e.target.value }))} />
            <Input label="End Date" type="date" value={batchForm.endDate} onChange={e => setBatchForm(f => ({ ...f, endDate: e.target.value }))} />
          </div>
          <Select label="Status" value={batchForm.status} onChange={e => setBatchForm(f => ({ ...f, status: e.target.value }))}>
            <option value="ACTIVE">Active</option>
            <option value="UPCOMING">Upcoming</option>
            <option value="COMPLETED">Completed</option>
          </Select>
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" className="flex-1" onClick={() => setBatchModal(false)}>Cancel</Button>
            <Button className="flex-1" loading={saving} onClick={handleCreateBatch}>Create</Button>
          </div>
        </div>
      </Modal>

      <Modal open={topicModal} onClose={() => setTopicModal(false)} title="Add Syllabus Topic">
        <div className="space-y-4">
          <Input label="Topic Name" placeholder="e.g. React Hooks" value={topicForm.topicName} onChange={e => setTopicForm(f => ({ ...f, topicName: e.target.value }))} />
          <Input label="Description" placeholder="Brief description..." value={topicForm.description} onChange={e => setTopicForm(f => ({ ...f, description: e.target.value }))} />
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" className="flex-1" onClick={() => setTopicModal(false)}>Cancel</Button>
            <Button className="flex-1" loading={saving} onClick={handleAddTopic}>Add Topic</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
