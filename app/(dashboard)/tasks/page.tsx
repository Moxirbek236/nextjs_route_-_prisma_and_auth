'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

interface Task {
  id: string
  title: string
  description: string | null
  status: string
  priority: string
  dueDate: string | null
  relatedTo: string | null
}

export default function TasksPage() {
  const router = useRouter()
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editTask, setEditTask] = useState<Task | null>(null)
  const [form, setForm] = useState({ title: '', description: '', status: 'todo', priority: 'medium', dueDate: '' })

  async function loadTasks() {
    const res = await fetch(`/api/tasks${filterStatus ? `?status=${filterStatus}` : ''}`)
    if (res.status === 401) { router.push('/'); return }
    const data = await res.json()
    setTasks(data.tasks)
    setLoading(false)
  }

  useEffect(() => { loadTasks() }, [filterStatus, router])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const method = editTask ? 'PUT' : 'POST'
    const url = editTask ? `/api/tasks/${editTask.id}` : '/api/tasks'

    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })

    setShowModal(false)
    setEditTask(null)
    setForm({ title: '', description: '', status: 'todo', priority: 'medium', dueDate: '' })
    loadTasks()
  }

  async function handleStatusChange(id: string, status: string) {
    await fetch(`/api/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, ...(status === 'done' ? { completedAt: new Date().toISOString() } : { completedAt: null }) }),
    })
    loadTasks()
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure?')) return
    await fetch(`/api/tasks/${id}`, { method: 'DELETE' })
    loadTasks()
  }

  function getPriorityColor(priority: string) {
    const colors: Record<string, string> = { low: 'bg-gray-100 text-gray-600', medium: 'bg-yellow-100 text-yellow-700', high: 'bg-red-100 text-red-700' }
    return colors[priority] || 'bg-gray-100 text-gray-600'
  }

  function getStatusColor(status: string) {
    const colors: Record<string, string> = { todo: 'bg-gray-100 text-gray-600', in_progress: 'bg-blue-100 text-blue-700', done: 'bg-green-100 text-green-700' }
    return colors[status] || 'bg-gray-100 text-gray-600'
  }

  if (loading) return <div className="flex items-center justify-center h-64"><div className="text-gray-400">Loading...</div></div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Tasks</h1>
        <button onClick={() => { setEditTask(null); setForm({ title: '', description: '', status: 'todo', priority: 'medium', dueDate: '' }); setShowModal(true) }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">+ Add Task</button>
      </div>

      <div className="flex gap-2 flex-wrap">
        {['', 'todo', 'in_progress', 'done'].map((status) => (
          <button key={status} onClick={() => setFilterStatus(status)}
            className={`px-3 py-1.5 rounded-lg text-sm capitalize ${filterStatus === status ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {status || 'All'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Todo Column */}
        <div className="bg-gray-50 rounded-xl p-4">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">To Do ({tasks.filter((t) => t.status === 'todo').length})</h2>
          <div className="space-y-3">
            {tasks.filter((t) => t.status === 'todo').map((task) => (
              <TaskCard key={task.id} task={task} onStatusChange={handleStatusChange} onEdit={() => { setEditTask(task); setForm({ title: task.title, description: task.description || '', status: task.status, priority: task.priority, dueDate: task.dueDate ? task.dueDate.split('T')[0] : '' }); setShowModal(true) }} onDelete={() => handleDelete(task.id)} getPriorityColor={getPriorityColor} />
            ))}
          </div>
        </div>

        {/* In Progress Column */}
        <div className="bg-blue-50 rounded-xl p-4">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">In Progress ({tasks.filter((t) => t.status === 'in_progress').length})</h2>
          <div className="space-y-3">
            {tasks.filter((t) => t.status === 'in_progress').map((task) => (
              <TaskCard key={task.id} task={task} onStatusChange={handleStatusChange} onEdit={() => { setEditTask(task); setForm({ title: task.title, description: task.description || '', status: task.status, priority: task.priority, dueDate: task.dueDate ? task.dueDate.split('T')[0] : '' }); setShowModal(true) }} onDelete={() => handleDelete(task.id)} getPriorityColor={getPriorityColor} />
            ))}
          </div>
        </div>

        {/* Done Column */}
        <div className="bg-green-50 rounded-xl p-4">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Done ({tasks.filter((t) => t.status === 'done').length})</h2>
          <div className="space-y-3">
            {tasks.filter((t) => t.status === 'done').map((task) => (
              <TaskCard key={task.id} task={task} onStatusChange={handleStatusChange} onEdit={() => { setEditTask(task); setForm({ title: task.title, description: task.description || '', status: task.status, priority: task.priority, dueDate: task.dueDate ? task.dueDate.split('T')[0] : '' }); setShowModal(true) }} onDelete={() => handleDelete(task.id)} getPriorityColor={getPriorityColor} />
            ))}
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">{editTask ? 'Edit Task' : 'Add Task'}</h2>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input placeholder="Task Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 border rounded-lg" required />
              <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 border rounded-lg" rows={2} />
              <div className="flex gap-2">
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="flex-1 px-3 py-2 border rounded-lg">
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
                <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="flex-1 px-3 py-2 border rounded-lg">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">{editTask ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function TaskCard({ task, onStatusChange, onEdit, onDelete, getPriorityColor }: {
  task: Task
  onStatusChange: (id: string, status: string) => void
  onEdit: () => void
  onDelete: () => void
  getPriorityColor: (p: string) => string
}) {
  return (
    <div className="bg-white rounded-lg p-3 shadow-sm border">
      <div className="flex items-start justify-between">
        <h4 className="font-medium text-gray-900 text-sm">{task.title}</h4>
        <span className={`text-xs px-2 py-0.5 rounded-full ${getPriorityColor(task.priority)}`}>{task.priority}</span>
      </div>
      {task.description && <p className="text-xs text-gray-500 mt-1">{task.description}</p>}
      {task.dueDate && (
        <p className="text-xs text-gray-400 mt-2">
          Due: {new Date(task.dueDate).toLocaleDateString()}
        </p>
      )}
      <div className="flex items-center justify-between mt-3">
        <div className="flex gap-1">
          {task.status === 'todo' && (
            <button onClick={() => onStatusChange(task.id, 'in_progress')} className="text-xs text-blue-600 hover:underline">Start</button>
          )}
          {task.status === 'in_progress' && (
            <button onClick={() => onStatusChange(task.id, 'done')} className="text-xs text-green-600 hover:underline">Complete</button>
          )}
          {task.status === 'done' && (
            <button onClick={() => onStatusChange(task.id, 'todo')} className="text-xs text-gray-600 hover:underline">Reopen</button>
          )}
        </div>
        <div className="flex gap-2">
          <button onClick={onEdit} className="text-xs text-blue-600 hover:underline">Edit</button>
          <button onClick={onDelete} className="text-xs text-red-600 hover:underline">Del</button>
        </div>
      </div>
    </div>
  )
}