'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Download, Loader2, BarChart3, Calendar } from 'lucide-react'

const MONTHS = [
  'Januari', 'Februari', 'Maart', 'April', 'Mei', 'Juni',
  'Juli', 'Augustus', 'September', 'Oktober', 'November', 'December'
]

function ReportsContent() {
  const searchParams = useSearchParams()
  const preselectedClientId = searchParams.get('clientId') || ''

  const [clients, setClients] = useState<Array<{ id: string; name: string }>>([])
  const [clientId, setClientId] = useState(preselectedClientId)
  const [month, setMonth] = useState(new Date().getMonth() + 1)
  const [year, setYear] = useState(new Date().getFullYear())
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState<{ count: number; total: number; byCategory: Record<string, number> } | null>(null)

  useEffect(() => {
    fetch('/api/clients').then(r => r.json()).then(setClients)
  }, [])

  useEffect(() => {
    if (!clientId) return
    fetch(`/api/reports/stats?clientId=${clientId}&month=${month}&year=${year}`)
      .then(r => r.json())
      .then(setStats)
      .catch(() => setStats(null))
  }, [clientId, month, year])

  async function handleDownload() {
    if (!clientId) return
    setLoading(true)
    try {
      const res = await fetch(`/api/reports/pdf?clientId=${clientId}&month=${month}&year=${year}`)
      if (!res.ok) throw new Error('PDF genereren mislukt')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      const clientName = clients.find(c => c.id === clientId)?.name || 'klant'
      a.download = `luca-overzicht-${clientName}-${MONTHS[month-1]}-${year}.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      alert('PDF genereren mislukt: ' + (err instanceof Error ? err.message : 'Onbekende fout'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-zinc-900 rounded-xl border border-zinc-800 p-6">
        <h2 className="font-semibold mb-4 flex items-center gap-2">
          <Calendar size={18} className="text-indigo-400" />
          Selecteer periode en klant
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm text-zinc-400 mb-2">Klant</label>
            <select
              value={clientId}
              onChange={e => setClientId(e.target.value)}
              className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white text-sm focus:outline-none focus:border-indigo-500"
            >
              <option value="">Selecteer klant...</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm text-zinc-400 mb-2">Maand</label>
            <select
              value={month}
              onChange={e => setMonth(Number(e.target.value))}
              className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white text-sm focus:outline-none focus:border-indigo-500"
            >
              {MONTHS.map((m, i) => <option key={i} value={i+1}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm text-zinc-400 mb-2">Jaar</label>
            <select
              value={year}
              onChange={e => setYear(Number(e.target.value))}
              className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white text-sm focus:outline-none focus:border-indigo-500"
            >
              {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Stats */}
      {clientId && stats && (
        <div className="bg-zinc-900 rounded-xl border border-zinc-800 p-6">
          <h2 className="font-semibold mb-4">
            Overzicht {MONTHS[month-1]} {year}
          </h2>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-zinc-800 rounded-lg p-4">
              <p className="text-sm text-zinc-400 mb-1">Aantal facturen</p>
              <p className="text-3xl font-bold">{stats.count}</p>
            </div>
            <div className="bg-zinc-800 rounded-lg p-4">
              <p className="text-sm text-zinc-400 mb-1">Totaalbedrag</p>
              <p className="text-3xl font-bold">€{stats.total.toFixed(2)}</p>
            </div>
          </div>
          {Object.keys(stats.byCategory).length > 0 && (
            <div>
              <p className="text-sm text-zinc-400 mb-3">Per categorie</p>
              <div className="space-y-2">
                {Object.entries(stats.byCategory).map(([cat, amount]) => (
                  <div key={cat} className="flex justify-between items-center">
                    <span className="text-sm text-zinc-300">{cat}</span>
                    <span className="text-sm font-medium">€{Number(amount).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Download */}
      <button
        onClick={handleDownload}
        disabled={!clientId || loading}
        className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-medium transition-colors flex items-center justify-center gap-3 text-white text-lg"
      >
        {loading ? <Loader2 size={22} className="animate-spin" /> : <Download size={22} />}
        {loading ? 'PDF genereren...' : 'Maandoverzicht downloaden (PDF)'}
      </button>

      {!clientId && (
        <p className="text-center text-zinc-500 text-sm">Selecteer eerst een klant en periode</p>
      )}
    </div>
  )
}

export default function ReportsPage() {
  return (
    <div className="p-8 text-white">
      <div className="mb-8">
        <h1 className="text-2xl font-bold flex items-center gap-3">
          <BarChart3 size={24} className="text-indigo-400" />
          Rapportages
        </h1>
        <p className="text-zinc-400 mt-1">Genereer maandoverzichten per klant als PDF</p>
      </div>
      <div className="max-w-2xl">
        <Suspense fallback={<div className="text-zinc-400">Laden...</div>}>
          <ReportsContent />
        </Suspense>
      </div>
    </div>
  )
}
