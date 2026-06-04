'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

interface Contact {
  id: string
  firstName: string
  lastName: string
  email: string | null
  phone: string | null
  position: string | null
  notes: string | null
  company: { name: string } | null
}

export default function ContactsPage() {
  const router = useRouter()
  const [contacts, setContacts] = useState<Contact[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editContact, setEditContact] = useState<Contact | null>(null)
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', position: '', notes: '' })

  async function loadContacts() {
    const res = await fetch(`/api/contacts${search ? `?search=${search}` : ''}`)
    if (res.status === 401) { router.push('/'); return }
    const data = await res.json()
    setContacts(data.contacts)
    setLoading(false)
  }

  useEffect(() => { loadContacts() }, [search, router])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const method = editContact ? 'PUT' : 'POST'
    const url = editContact ? `/api/contacts/${editContact.id}` : '/api/contacts'

    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })

    setShowModal(false)
    setEditContact(null)
    setForm({ firstName: '', lastName: '', email: '', phone: '', position: '', notes: '' })
    loadContacts()
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure?')) return
    await fetch(`/api/contacts/${id}`, { method: 'DELETE' })
    loadContacts()
  }

  function openEdit(contact: Contact) {
    setEditContact(contact)
    setForm({
      firstName: contact.firstName,
      lastName: contact.lastName,
      email: contact.email || '',
      phone: contact.phone || '',
      position: contact.position || '',
      notes: contact.notes || '',
    })
    setShowModal(true)
  }

  function openCreate() {
    setEditContact(null)
    setForm({ firstName: '', lastName: '', email: '', phone: '', position: '', notes: '' })
    setShowModal(true)
  }

  if (loading) return <div className="flex items-center justify-center h-64"><div className="text-gray-400">Loading...</div></div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Contacts</h1>
        <button onClick={openCreate} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
          + Add Contact
        </button>
      </div>

      <input
        type="text"
        placeholder="Search contacts..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
      />

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500">
            <tr>
              <th className="text-left p-4 font-medium">Name</th>
              <th className="text-left p-4 font-medium">Email</th>
              <th className="text-left p-4 font-medium">Phone</th>
              <th className="text-left p-4 font-medium">Position</th>
              <th className="text-left p-4 font-medium">Company</th>
              <th className="text-right p-4 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {contacts.map((contact) => (
              <tr key={contact.id} className="border-t hover:bg-gray-50">
                <td className="p-4 text-gray-900">{contact.firstName} {contact.lastName}</td>
                <td className="p-4 text-gray-600">{contact.email || '-'}</td>
                <td className="p-4 text-gray-600">{contact.phone || '-'}</td>
                <td className="p-4 text-gray-600">{contact.position || '-'}</td>
                <td className="p-4 text-gray-600">{contact.company?.name || '-'}</td>
                <td className="p-4 text-right space-x-2">
                  <button onClick={() => openEdit(contact)} className="text-blue-600 hover:underline">Edit</button>
                  <button onClick={() => handleDelete(contact.id)} className="text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
            {contacts.length === 0 && (
              <tr><td colSpan={6} className="p-4 text-center text-gray-400">No contacts found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">{editContact ? 'Edit Contact' : 'Add Contact'}</h2>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input placeholder="First Name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className="w-full px-3 py-2 border rounded-lg" required />
              <input placeholder="Last Name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className="w-full px-3 py-2 border rounded-lg" required />
              <input placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
              <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
              <input placeholder="Position" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
              <textarea placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full px-3 py-2 border rounded-lg" rows={2} />
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">{editContact ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}