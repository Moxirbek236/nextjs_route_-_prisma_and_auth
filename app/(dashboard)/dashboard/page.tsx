'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

interface DashboardData {
  stats: {
    totalContacts: number
    totalCompanies: number
    totalDeals: number
    totalTasks: number
    pipelineValue: number
    wonRevenue: number
  }
  dealsByStage: { stage: string; count: number; value: number }[]
  recentDeals: any[]
  tasksByStatus: { status: string; count: number }[]
}

export default function DashboardPage() {
  const router = useRouter()
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard')
      .then((res) => {
        if (res.status === 401) router.push('/')
        return res.json()
      })
      .then((data) => setData(data))
      .catch(() => router.push('/'))
      .finally(() => setLoading(false))
  }, [router])

  if (loading) return <div className="flex items-center justify-center h-64"><div className="text-gray-400">Loading...</div></div>
  if (!data) return null

  const { stats, dealsByStage, recentDeals, tasksByStatus } = data

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard label="Contacts" value={stats.totalContacts} color="bg-blue-500" />
        <StatCard label="Companies" value={stats.totalCompanies} color="bg-purple-500" />
        <StatCard label="Deals" value={stats.totalDeals} color="bg-green-500" />
        <StatCard label="Tasks" value={stats.totalTasks} color="bg-orange-500" />
        <StatCard label="Pipeline" value={`$${stats.pipelineValue.toLocaleString()}`} color="bg-indigo-500" />
        <StatCard label="Won Revenue" value={`$${stats.wonRevenue.toLocaleString()}`} color="bg-teal-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pipeline Stages */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Pipeline Stages</h2>
          <div className="space-y-3">
            {dealsByStage.map((stage) => (
              <div key={stage.stage} className="flex items-center justify-between">
                <span className="text-sm capitalize text-gray-600">{stage.stage.replace('_', ' ')}</span>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-gray-900">{stage.count} deals</span>
                  <span className="text-sm text-gray-500">${stage.value.toLocaleString()}</span>
                </div>
              </div>
            ))}
            {dealsByStage.length === 0 && (
              <p className="text-gray-400 text-sm">No deals yet</p>
            )}
          </div>
        </div>

        {/* Task Status */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Task Status</h2>
          <div className="space-y-3">
            {tasksByStatus.map((t) => (
              <div key={t.status} className="flex items-center justify-between">
                <span className="text-sm capitalize text-gray-600">{t.status.replace('_', ' ')}</span>
                <span className="text-sm font-medium text-gray-900">{t.count} tasks</span>
              </div>
            ))}
            {tasksByStatus.length === 0 && (
              <p className="text-gray-400 text-sm">No tasks yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Deals */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Deals</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b">
                <th className="pb-3 font-medium">Title</th>
                <th className="pb-3 font-medium">Value</th>
                <th className="pb-3 font-medium">Stage</th>
                <th className="pb-3 font-medium">Contact</th>
                <th className="pb-3 font-medium">Company</th>
              </tr>
            </thead>
            <tbody>
              {recentDeals.map((deal) => (
                <tr key={deal.id} className="border-b last:border-0">
                  <td className="py-3 text-gray-900">{deal.title}</td>
                  <td className="py-3 text-gray-900">${deal.value.toLocaleString()}</td>
                  <td className="py-3">
                    <span className="px-2 py-1 rounded-full text-xs capitalize bg-blue-100 text-blue-700">
                      {deal.stage.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3 text-gray-600">
                    {deal.contact ? `${deal.contact.firstName} ${deal.contact.lastName}` : '-'}
                  </td>
                  <td className="py-3 text-gray-600">{deal.company?.name || '-'}</td>
                </tr>
              ))}
              {recentDeals.length === 0 && (
                <tr><td colSpan={5} className="py-4 text-center text-gray-400">No deals yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-4">
      <div className={`w-3 h-3 rounded-full ${color} mb-2`} />
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  )
}