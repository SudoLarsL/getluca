'use client'

import { useState, useEffect } from 'react'
import { Building2, Save, Loader2 } from 'lucide-react'

interface Office {
  id: string
  name: string
  logoUrl: string | null
  brandColor: string
}

export default function OfficePage() {
  const [office, setOffice] = useState<Office | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [form, setForm] = useState({ name: '', brandColor: '#6366f1', logoUrl: '' })

  useEffect(() => {
    fetch('/api/office').then(r => r.json()).then(data => {
      if (data && data.id) {
        setOffice(data)
        setForm({ name: data.name, brandColor: data.brandColor, logoUrl: data.logoUrl || '' })
      }
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const method = office ? 'PUT' : 'POST'
      const res = await fetch('/api/office', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      setOffice(data)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 size={32} className="text-indigo-400 animate-spin" />
    </div>
  )

  return (
    <div className="p-8 text-white max-w-lg">
      <div className="flex items-center gap-3 mb-8">
        <Building2 size={24} className="text-indigo-400" />
        <h1 className="text-2xl font-bold">Kantoorinstellingen</h1>
      </div>

      {/* Preview */}
      <div 
        className="rounded-xl p-6 mb-8 border border-zinc-800"
        style={{ background: `linear-gradient(135deg, ${form.brandColor}20, ${form.brandColor}05)` }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-xl overflow-hidden"
            style={{ backgroundColor: form.brandColor }}
          >
            {form.logoUrl ? (
              <img src={form.logoUrl} alt="" className="w-full h-full object-cover" />
            ) : (
              (form.name || 'L').charAt(0).toUpperCase()
            )}
          </div>
          <div>
            <p className="font-bold text-white">{form.name || 'Mijn Kantoor'}</p>
            <p className="text-xs" style={{ color: form.brandColor }}>Powered by Luca</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">Kantoornaam *</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            className="w-full px-4 py-3 bg-zinc-900 border border-zinc-700 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
            placeholder="Accountantskantoor BV"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">Logo URL</label>
          <input
            type="url"
            value={form.logoUrl}
            onChange={e => setForm(f => ({ ...f, logoUrl: e.target.value }))}
            className="w-full px-4 py-3 bg-zinc-900 border border-zinc-700 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
            placeholder="https://..."
          />
          <p className="text-xs text-zinc-500 mt-1">URL naar uw logo (PNG/SVG aanbevolen)</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">Huiskleur</label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={form.brandColor}
              onChange={e => setForm(f => ({ ...f, brandColor: e.target.value }))}
              className="w-12 h-12 rounded-lg cursor-pointer bg-transparent border-0 p-0"
            />
            <input
              type="text"
              value={form.brandColor}
              onChange={e => setForm(f => ({ ...f, brandColor: e.target.value }))}
              className="flex-1 px-4 py-3 bg-zinc-900 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-indigo-500 font-mono"
              placeholder="#6366f1"
            />
          </div>
          <div className="flex gap-2 mt-3">
            {['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#0ea5e9'].map(c => (
              <button
                key={c}
                type="button"
                onClick={() => setForm(f => ({ ...f, brandColor: c }))}
                className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${form.brandColor === c ? 'border-white scale-110' : 'border-transparent'}`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 text-white"
          style={{ backgroundColor: form.brandColor }}
        >
          {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
          {saving ? 'Opslaan...' : saved ? 'Opgeslagen! ✓' : 'Instellingen opslaan'}
        </button>
      </form>
    </div>
  )
}
