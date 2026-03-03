'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function NewClientPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ name: '', email: '' })
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) {
        const d = await res.json()
        throw new Error(d.error || 'Onbekende fout')
      }
      router.push('/dashboard/clients')
      router.refresh()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Fout bij opslaan'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-8 text-white max-w-lg">
      <Link href="/dashboard/clients" className="flex items-center gap-2 text-zinc-400 hover:text-white mb-8 text-sm">
        <ArrowLeft size={16} />
        Terug naar klanten
      </Link>
      <h1 className="text-2xl font-bold mb-6">Nieuwe klant</h1>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">Naam *</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            className="w-full px-4 py-3 bg-zinc-900 border border-zinc-700 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
            placeholder="Bedrijfsnaam of naam"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">E-mailadres *</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
            className="w-full px-4 py-3 bg-zinc-900 border border-zinc-700 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
            placeholder="klant@bedrijf.nl"
          />
        </div>
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-lg font-medium transition-colors"
        >
          {loading ? 'Opslaan...' : 'Klant aanmaken'}
        </button>
      </form>
    </div>
  )
}
