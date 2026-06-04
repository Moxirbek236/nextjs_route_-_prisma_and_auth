'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

interface Company {
  id: string
  name: string
  website: string | null
  phone: string | null
  email: string | null
  industry: string | null
  notes: string | null
  _count: { contacts: number; deals: number }
}

export default function CompaniesPage() {
  const router = useRouter()
  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editCompany, setEditCompany] = useState<Company | null>(null)
  const [form, setForm] = useState({ name: '', website: '', phone: '', email: '', industry: '', notes: '' })

  async function loadCompanies() {
    const res = await fetch(`/api/companies${search ? `?search=${search}` : ''}`)
    if (res.status === 401) { router.push('/'); return }
    const data = await res.json()
    setCompanies(data.companies)
    setLoading(false)
  }

  useEffect(() => { loadCompanies() }, [search, router])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const method = editCompany ? 'PUT' : 'POST'
    const url = editCompany ? `/api/companies/${editCompany.id}` : '/api/companies'

    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })

    setShowModal(false)
    setEditCompany(null)
    setForm({ name: '', website: '', phone: '', email: '', industry: '', notes: '' })
    loadCompanies()
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure?')) return
    await fetch(`/api/companies/${id}`, { method: 'DELETE' })
    loadCompanies()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Companies</h1>
        <button onClick={() => { setEditCompany(null); setForm({ name: '', website: '', phone: '', email: '', industry: '', notes: '' }); setShowModal(true) }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">+ Add Company</button>
      </div>

      <input type="text" placeholder="Search companies..." value={search} onChange={(e) => setSearch(e.target.value)}
        className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500">
            <tr>
              <th className="text-left p-4 font-medium">Name</th>
              <th className="text-left p-4 font-medium">Industry</th>
              <th className="text-left p-4 font-medium">Email</th>
              <th className="text-left p-4 font-medium">Phone</th>
              <th className="text-center p-4 font-medium">Contacts</th>
              <th className="text-center p-4 font-medium">Deals</th>
              <th className="text-right p-4 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {companies.map((company) => (
              <tr key={company.id} className="border-t hover:bg-gray-50">
                <td className="p-4 font-medium text-gray-900">{company.name}</td>
                <td className="p-4 text-gray-600">{company.industry || '-'}</td>
                <td className="p-4 text-gray-600">{company.email || '-'}</td>
                <td className="p-4 text-gray-600">{company.phone || '-'}</td>
                <td className="p-4 text-center text-gray-600">{company._count.contacts}</td>
                <td className="p-4 text-center text-gray-600">{company._count.deals}</td>
                <td className="p-4 text-right space-x-2">
                  <button onClick={() => { setEditCompany(company); setForm({ name: company.name, website: company.website || '', phone: company.phone || '', email: company.email || '', industry: company.industry || '', notes: company.notes || '' }); setShowModal(true) }}
                    className="text-blue-600 hover:underline">Edit</button>
                  <button onClick={() => handleDelete(company.id)} className="text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
            {companies.length === 0 && <tr><td colSpan={7} className="p-4 text-center text-gray-400">No companies found</td></tr>}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">{editCompany ? 'Edit Company' : 'Add Company'}</h2>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input placeholder="Company Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border rounded-lg" required />
              <input placeholder="Website" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
              <input placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
              <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
              <input placeholder="Industry" value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
              <textarea placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full px-3 py-2 border rounded-lg" rows={2} />
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">{editCompany ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}