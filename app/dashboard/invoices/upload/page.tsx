'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Upload, FileText, Loader2 } from 'lucide-react'

function UploadForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const preselectedClientId = searchParams.get('clientId') || ''

  const [clients, setClients] = useState<Array<{ id: string; name: string }>>([])
  const [clientId, setClientId] = useState(preselectedClientId)
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<{ vendor?: string; amount?: number; category?: string; [key: string]: unknown } | null>(null)

  useEffect(() => {
    fetch('/api/clients').then(r => r.json()).then(setClients)
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!file || !clientId) return
    setLoading(true)
    setError('')
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('clientId', clientId)

      const res = await fetch('/api/invoices/upload', {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Upload mislukt')
      setResult(data)
      setTimeout(() => router.push('/dashboard/invoices'), 2000)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Fout bij uploaden'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  if (result) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <FileText size={32} className="text-emerald-400" />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">Factuur verwerkt! ✓</h2>
        <p className="text-zinc-400 text-sm">AI heeft de factuur geanalyseerd</p>
        <div className="mt-6 bg-zinc-900 rounded-xl border border-zinc-800 p-5 text-left max-w-sm mx-auto">
          {result.vendor && <p className="text-sm"><span className="text-zinc-400">Leverancier:</span> <span className="text-white font-medium">{String(result.vendor)}</span></p>}
          {result.amount && <p className="text-sm mt-2"><span className="text-zinc-400">Bedrag:</span> <span className="text-white font-medium">€{Number(result.amount).toFixed(2)}</span></p>}
          {result.category && <p className="text-sm mt-2"><span className="text-zinc-400">Categorie:</span> <span className="text-white font-medium">{String(result.category)}</span></p>}
        </div>
        <p className="text-zinc-500 text-xs mt-4">Wordt doorgestuurd naar overzicht...</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-2">Klant *</label>
        <select
          required
          value={clientId}
          onChange={e => setClientId(e.target.value)}
          className="w-full px-4 py-3 bg-zinc-900 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-indigo-500"
        >
          <option value="">Selecteer klant...</option>
          {clients.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        {clients.length === 0 && (
          <p className="text-xs text-amber-400 mt-2">
            Nog geen klanten — <Link href="/dashboard/clients/new" className="underline">klant aanmaken</Link>
          </p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-2">Factuurbestand *</label>
        <div
          className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
            file ? 'border-indigo-500 bg-indigo-500/5' : 'border-zinc-700 hover:border-zinc-500'
          }`}
        >
          {file ? (
            <div>
              <FileText size={32} className="text-indigo-400 mx-auto mb-3" />
              <p className="font-medium text-white">{file.name}</p>
              <p className="text-sm text-zinc-400 mt-1">{(file.size / 1024).toFixed(1)} KB</p>
              <button type="button" onClick={() => setFile(null)} className="text-xs text-zinc-500 hover:text-white mt-2">
                Verwijderen
              </button>
            </div>
          ) : (
            <label className="cursor-pointer">
              <Upload size={32} className="text-zinc-500 mx-auto mb-3" />
              <p className="text-zinc-300 font-medium">Klik om bestand te kiezen</p>
              <p className="text-sm text-zinc-500 mt-1">PDF, JPG, PNG — max 10MB</p>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                className="hidden"
                onChange={e => setFile(e.target.files?.[0] || null)}
              />
            </label>
          )}
        </div>
      </div>

      {error && <p className="text-red-400 text-sm bg-red-500/10 px-4 py-3 rounded-lg">{error}</p>}

      <button
        type="submit"
        disabled={loading || !file || !clientId}
        className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <Loader2 size={18} className="animate-spin" />
            AI verwerkt factuur...
          </>
        ) : (
          <>
            <Upload size={18} />
            Uploaden & verwerken
          </>
        )}
      </button>
    </form>
  )
}

export default function UploadPage() {
  return (
    <div className="p-8 text-white max-w-lg">
      <Link href="/dashboard/invoices" className="flex items-center gap-2 text-zinc-400 hover:text-white mb-8 text-sm">
        <ArrowLeft size={16} />
        Terug naar facturen
      </Link>
      <h1 className="text-2xl font-bold mb-2">Factuur uploaden</h1>
      <p className="text-zinc-400 text-sm mb-8">AI analyseert automatisch: leverancier, bedrag, categorie</p>
      <Suspense>
        <UploadForm />
      </Suspense>
    </div>
  )
}
