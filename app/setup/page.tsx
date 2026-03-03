'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Building2, ArrowRight } from 'lucide-react'

export default function SetupPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ name: '', brandColor: '#6366f1', logoUrl: '' })

  async function handleSetup() {
    setLoading(true)
    try {
      await fetch('/api/office', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      router.push('/dashboard')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-indigo-600 flex items-center justify-center mx-auto mb-4">
            <Building2 size={32} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">Kantoor aanmaken</h1>
          <p className="text-zinc-400 mt-2">Stel uw white-label omgeving in</p>
        </div>

        <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-8 space-y-6">
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">Kantoornaam *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
              placeholder="Accountantskantoor De Vries"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">Logo URL (optioneel)</label>
            <input
              type="url"
              value={form.logoUrl}
              onChange={e => setForm(f => ({ ...f, logoUrl: e.target.value }))}
              className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
              placeholder="https://uw-logo.png"
            />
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
              <span className="text-zinc-400 font-mono text-sm">{form.brandColor}</span>
            </div>
            <div className="flex gap-2 mt-3">
              {['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#0ea5e9'].map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, brandColor: c }))}
                  className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${form.brandColor === c ? 'border-white' : 'border-transparent'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          {/* Preview */}
          <div 
            className="rounded-xl p-4 border border-zinc-700"
            style={{ background: `linear-gradient(135deg, ${form.brandColor}20, ${form.brandColor}05)` }}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold"
                style={{ backgroundColor: form.brandColor }}>
                {(form.name || 'L').charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-medium text-white text-sm">{form.name || 'Uw kantoor'}</p>
                <p className="text-xs" style={{ color: form.brandColor }}>Powered by Luca</p>
              </div>
            </div>
          </div>

          <button
            onClick={handleSetup}
            disabled={loading || !form.name}
            className="w-full py-3 rounded-xl font-medium text-white transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            style={{ backgroundColor: form.brandColor }}
          >
            {loading ? 'Aanmaken...' : <>Kantoor aanmaken <ArrowRight size={18} /></>}
          </button>
        </div>
      </div>
    </div>
  )
}
