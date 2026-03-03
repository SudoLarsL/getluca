import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { ArrowLeft, FileText, Plus, Download } from 'lucide-react'
import { notFound } from 'next/navigation'

async function getClient(id: string) {
  try {
    return await prisma.client.findUnique({
      where: { id },
      include: {
        invoices: { orderBy: { createdAt: 'desc' } }
      }
    })
  } catch {
    return null
  }
}

export default async function ClientDetailPage({ params }: { params: { id: string } }) {
  const client = await getClient(params.id)
  if (!client) notFound()

  const totalAmount = client.invoices.reduce((sum, inv) => sum + (inv.amount || 0), 0)
  const processed = client.invoices.filter(i => i.status === 'processed').length

  return (
    <div className="p-8 text-white">
      <Link href="/dashboard/clients" className="flex items-center gap-2 text-zinc-400 hover:text-white mb-8 text-sm">
        <ArrowLeft size={16} />
        Terug naar klanten
      </Link>

      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-indigo-600/20 flex items-center justify-center text-indigo-400 font-bold text-2xl">
            {client.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-bold">{client.name}</h1>
            <p className="text-zinc-400">{client.email}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Link
            href={`/dashboard/reports?clientId=${client.id}`}
            className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-sm transition-colors"
          >
            <Download size={16} />
            Maandoverzicht
          </Link>
          <Link
            href={`/dashboard/invoices/upload?clientId=${client.id}`}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm font-medium transition-colors"
          >
            <Plus size={16} />
            Factuur uploaden
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-zinc-900 rounded-xl p-4 border border-zinc-800">
          <p className="text-sm text-zinc-400 mb-1">Totaal facturen</p>
          <p className="text-2xl font-bold">{client.invoices.length}</p>
        </div>
        <div className="bg-zinc-900 rounded-xl p-4 border border-zinc-800">
          <p className="text-sm text-zinc-400 mb-1">Verwerkt</p>
          <p className="text-2xl font-bold text-emerald-400">{processed}</p>
        </div>
        <div className="bg-zinc-900 rounded-xl p-4 border border-zinc-800">
          <p className="text-sm text-zinc-400 mb-1">Totaalbedrag</p>
          <p className="text-2xl font-bold">€{totalAmount.toFixed(2)}</p>
        </div>
      </div>

      {/* Invoices */}
      <div className="bg-zinc-900 rounded-xl border border-zinc-800">
        <div className="p-5 border-b border-zinc-800">
          <h2 className="font-semibold">Facturen</h2>
        </div>
        {client.invoices.length === 0 ? (
          <div className="text-center py-12 text-zinc-500">
            <FileText size={32} className="mx-auto mb-3 opacity-30" />
            <p>Nog geen facturen voor deze klant</p>
          </div>
        ) : (
          <div className="divide-y divide-zinc-800">
            {client.invoices.map((inv) => (
              <Link key={inv.id} href={`/dashboard/invoices/${inv.id}`} className="flex items-center justify-between p-4 hover:bg-zinc-800/50 transition-colors">
                <div className="flex items-center gap-4">
                  <FileText size={20} className="text-zinc-500" />
                  <div>
                    <p className="font-medium">{inv.vendor || 'Onbekende leverancier'}</p>
                    <p className="text-sm text-zinc-500">
                      {inv.category || 'Geen categorie'} • {inv.date ? new Date(inv.date).toLocaleDateString('nl-NL') : 'Datum onbekend'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium">{inv.amount ? `€${inv.amount.toFixed(2)}` : '—'}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    inv.status === 'processed' ? 'bg-emerald-500/20 text-emerald-400' :
                    inv.status === 'pending' ? 'bg-amber-500/20 text-amber-400' :
                    'bg-zinc-700 text-zinc-400'
                  }`}>
                    {inv.status === 'processed' ? 'Verwerkt' : inv.status === 'pending' ? 'Wachten' : inv.status}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
