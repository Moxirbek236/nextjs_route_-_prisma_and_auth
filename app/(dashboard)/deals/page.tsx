'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

interface Deal {
  id: string
  title: string
  value: number
  stage: string
  probability: number
  notes: string | null
  contact: { firstName: string; lastName: string } | null
  company: { name: string } | null
}

const stages = ['lead', 'qualified', 'proposal', 'negotiation', 'closed_won', 'closed_lost']

export default function DealsPage() {
  const router = useRouter()
  const [deals, setDeals] = useState<Deal[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStage, setFilterStage] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editDeal, setEditDeal] = useState<Deal | null>(null)
  const [form, setForm] = useState({ title: '', value: '', stage: 'lead', probability: '10', notes: '' })

  async function loadDeals() {
    const res = await fetch(`/api/deals${filterStage ? `?stage=${filterStage}` : ''}`)
    if (res.status === 401) { router.push('/'); return }
    const data = await res.json()
    setDeals(data.deals)
    setLoading(false)
  }

  useEffect(() => { loadDeals() }, [filterStage, router])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const method = editDeal ? 'PUT' : 'POST'
    const url = editDeal ? `/api/deals/${editDeal.id}` : '/api/deals'

    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, value: parseFloat(form.value), probability: parseInt(form.probability) }),
    })

    setShowModal(false)
    setEditDeal(null)
    setForm({ title: '', value: '', stage: 'lead', probability: '10', notes: '' })
    loadDeals()
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure?')) return
    await fetch(`/api/deals/${id}`, { method: 'DELETE' })
    loadDeals()
  }

  function getStageColor(stage: string) {
    const colors: Record<string, string> = {
      lead: 'bg-gray-100 text-gray-700',
      qualified: 'bg-blue-100 text-blue-700',
      proposal: 'bg-yellow-100 text-yellow-700',
      negotiation: 'bg-orange-100 text-orange-700',
      closed_won: 'bg-green-100 text-green-700',
      closed_lost: 'bg-red-100 text-red-700',
    }
    return colors[stage] || 'bg-gray-100 text-gray-700'
  }

  if (loading) return <div className="flex items-center justify-center h-64"><div className="text-gray-400">Loading...</div></div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Deals Pipeline</h1>
        <button onClick={() => { setEditDeal(null); setForm({ title: '', value: '', stage: 'lead', probability: '10', notes: '' }); setShowModal(true) }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">+ Add Deal</button>
      </div>

      <div className="flex gap-2 flex-wrap">
        <button onClick={() => setFilterStage('')} className={`px-3 py-1.5 rounded-lg text-sm ${!filterStage ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>All</button>
        {stages.map((stage) => (
          <button key={stage} onClick={() => setFilterStage(stage)}
            className={`px-3 py-1.5 rounded-lg text-sm capitalize ${filterStage === stage ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {stage.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {stages.map((stage) => {
          const stageDeals = deals.filter((d) => d.stage === stage)
          return (
            <div key={stage} className="bg-gray-50 rounded-xl p-4">
              <h3 className="text-sm font-semibold text-gray-700 capitalize mb-3">{stage.replace('_', ' ')} ({stageDeals.length})</h3>
              <div className="space-y-3">
                {stageDeals.map((deal) => (
                  <div key={deal.id} className="bg-white rounded-lg p-3 shadow-sm border">
                    <h4 className="font-medium text-gray-900 text-sm">{deal.title}</h4>
                    <p className="text-lg font-bold text-gray-900 mt-1">${deal.value.toLocaleString()}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="w-full bg-gray-200 rounded-full h-1.5">
                        <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${deal.probability}%` }} />
                      </div>
                      <span className="text-xs text-gray-500">{deal.probability}%</span>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-xs text-gray-500">{deal.company?.name || 'No company'}</span>
                      <div className="flex gap-1">
                        <button onClick={() => { setEditDeal(deal); setForm({ title: deal.title, value: deal.value.toString(), stage: deal.stage, probability: deal.probability.toString(), notes: deal.notes || '' }); setShowModal(true) }}
                          className="text-xs text-blue-600 hover:underline">Edit</button>
                        <button onClick={() => handleDelete(deal.id)} className="text-xs text-red-600 hover:underline">Del</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">{editDeal ? 'Edit Deal' : 'Add Deal'}</h2>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input placeholder="Deal Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 border rounded-lg" required />
              <input placeholder="Value ($)" type="number" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} className="w-full px-3 py-2 border rounded-lg" required />
              <div className="flex gap-2">
                <select value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value })} className="flex-1 px-3 py-2 border rounded-lg">
                  {stages.map((s) => <option key={s} value={s} className="capitalize">{s.replace('_', ' ')}</option>)}
                </select>
                <select value={form.probability} onChange={(e) => setForm({ ...form, probability: e.target.value })} className="w-24 px-3 py-2 border rounded-lg">
                  {[10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((p) => <option key={p} value={p}>{p}%</option>)}
                </select>
              </div>
              <textarea placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full px-3 py-2 border rounded-lg" rows={2} />
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">{editDeal ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}