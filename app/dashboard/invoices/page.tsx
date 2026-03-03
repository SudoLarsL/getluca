import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { FileText, Plus } from 'lucide-react'

async function getInvoices() {
  try {
    return await prisma.invoice.findMany({
      orderBy: { createdAt: 'desc' },
      include: { client: true },
      take: 100
    })
  } catch {
    return []
  }
}

export default async function InvoicesPage() {
  const invoices = await getInvoices()
  const total = invoices.reduce((s, i) => s + (i.amount || 0), 0)

  return (
    <div className="p-8 text-white">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Facturen</h1>
          <p className="text-zinc-400 mt-1">
            {invoices.length} facturen · Totaal: €{total.toFixed(2)}
          </p>
        </div>
        <Link
          href="/dashboard/invoices/upload"
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={16} />
          Factuur uploaden
        </Link>
      </div>

      {invoices.length === 0 ? (
        <div className="text-center py-20 text-zinc-500">
          <FileText size={48} className="mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium text-zinc-400 mb-2">Nog geen facturen</p>
          <p className="text-sm mb-6">Upload uw eerste factuur voor AI-verwerking</p>
          <Link href="/dashboard/invoices/upload" className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm font-medium transition-colors text-white">
            <Plus size={16} />
            Factuur uploaden
          </Link>
        </div>
      ) : (
        <div className="bg-zinc-900 rounded-xl border border-zinc-800 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-zinc-800">
                <th className="text-left px-5 py-3 text-xs font-medium text-zinc-400 uppercase tracking-wide">Leverancier</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-zinc-400 uppercase tracking-wide">Klant</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-zinc-400 uppercase tracking-wide">Categorie</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-zinc-400 uppercase tracking-wide">Bedrag</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-zinc-400 uppercase tracking-wide">Datum</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-zinc-400 uppercase tracking-wide">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-zinc-800/50 transition-colors">
                  <td className="px-5 py-4">
                    <Link href={`/dashboard/invoices/${inv.id}`} className="font-medium hover:text-indigo-400">
                      {inv.vendor || 'Onbekend'}
                    </Link>
                  </td>
                  <td className="px-5 py-4 text-zinc-400 text-sm">{inv.client.name}</td>
                  <td className="px-5 py-4 text-zinc-400 text-sm">{inv.category || '—'}</td>
                  <td className="px-5 py-4 font-medium">{inv.amount ? `€${inv.amount.toFixed(2)}` : '—'}</td>
                  <td className="px-5 py-4 text-zinc-400 text-sm">
                    {inv.date ? new Date(inv.date).toLocaleDateString('nl-NL') : '—'}
                  </td>
                  <td className="px-5 py-4">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      inv.status === 'processed' ? 'bg-emerald-500/20 text-emerald-400' :
                      inv.status === 'pending' ? 'bg-amber-500/20 text-amber-400' :
                      'bg-zinc-700 text-zinc-400'
                    }`}>
                      {inv.status === 'processed' ? 'Verwerkt' : inv.status === 'pending' ? 'Wachten' : inv.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
