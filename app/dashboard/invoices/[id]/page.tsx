import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { ArrowLeft, FileText } from 'lucide-react'
import { notFound } from 'next/navigation'

async function getInvoice(id: string) {
  try {
    return await prisma.invoice.findUnique({
      where: { id },
      include: { client: true }
    })
  } catch {
    return null
  }
}

export default async function InvoiceDetailPage({ params }: { params: { id: string } }) {
  const invoice = await getInvoice(params.id)
  if (!invoice) notFound()

  return (
    <div className="p-8 text-white max-w-2xl">
      <Link href="/dashboard/invoices" className="flex items-center gap-2 text-zinc-400 hover:text-white mb-8 text-sm">
        <ArrowLeft size={16} />
        Terug naar facturen
      </Link>

      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 bg-indigo-600/20 rounded-xl flex items-center justify-center">
          <FileText size={24} className="text-indigo-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">{invoice.vendor || 'Onbekende leverancier'}</h1>
          <p className="text-zinc-400">{invoice.client.name}</p>
        </div>
        <span className={`ml-auto text-sm px-3 py-1 rounded-full ${
          invoice.status === 'processed' ? 'bg-emerald-500/20 text-emerald-400' :
          invoice.status === 'pending' ? 'bg-amber-500/20 text-amber-400' :
          'bg-zinc-700 text-zinc-400'
        }`}>
          {invoice.status === 'processed' ? 'Verwerkt' : invoice.status === 'pending' ? 'Wachten' : invoice.status}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-zinc-900 rounded-xl border border-zinc-800 p-5">
          <p className="text-sm text-zinc-400 mb-1">Bedrag</p>
          <p className="text-2xl font-bold">{invoice.amount ? `€${invoice.amount.toFixed(2)}` : '—'}</p>
        </div>
        <div className="bg-zinc-900 rounded-xl border border-zinc-800 p-5">
          <p className="text-sm text-zinc-400 mb-1">Datum</p>
          <p className="text-2xl font-bold">
            {invoice.date ? new Date(invoice.date).toLocaleDateString('nl-NL') : '—'}
          </p>
        </div>
      </div>

      <div className="bg-zinc-900 rounded-xl border border-zinc-800 p-5 space-y-4">
        <div className="flex justify-between">
          <span className="text-zinc-400 text-sm">Categorie</span>
          <span className="font-medium">{invoice.category || '—'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-zinc-400 text-sm">Klant</span>
          <Link href={`/dashboard/clients/${invoice.clientId}`} className="font-medium text-indigo-400 hover:underline">
            {invoice.client.name}
          </Link>
        </div>
        <div className="flex justify-between">
          <span className="text-zinc-400 text-sm">Toegevoegd</span>
          <span className="font-medium">{new Date(invoice.createdAt).toLocaleDateString('nl-NL')}</span>
        </div>
      </div>

      {invoice.rawResponse && (
        <div className="mt-6 bg-zinc-900 rounded-xl border border-zinc-800 p-5">
          <p className="text-sm font-medium text-zinc-300 mb-3">AI Analyse</p>
          <pre className="text-xs text-zinc-500 overflow-auto">
            {JSON.stringify(invoice.rawResponse, null, 2)}
          </pre>
        </div>
      )}
    </div>
  )
}
