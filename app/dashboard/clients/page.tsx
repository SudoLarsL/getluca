import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Users, Plus, FileText, Mail } from 'lucide-react'

async function getClients() {
  try {
    return await prisma.client.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { invoices: true } }
      }
    })
  } catch {
    return []
  }
}

export default async function ClientsPage() {
  const clients = await getClients()

  return (
    <div className="p-8 text-white">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Klanten</h1>
          <p className="text-zinc-400 mt-1">{clients.length} klant{clients.length !== 1 ? 'en' : ''}</p>
        </div>
        <Link
          href="/dashboard/clients/new"
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={16} />
          Klant toevoegen
        </Link>
      </div>

      {clients.length === 0 ? (
        <div className="text-center py-20 text-zinc-500">
          <Users size={48} className="mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium text-zinc-400 mb-2">Nog geen klanten</p>
          <p className="text-sm mb-6">Voeg uw eerste klant toe om facturen te verwerken</p>
          <Link
            href="/dashboard/clients/new"
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm font-medium transition-colors text-white"
          >
            <Plus size={16} />
            Eerste klant toevoegen
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {clients.map((client) => (
            <Link
              key={client.id}
              href={`/dashboard/clients/${client.id}`}
              className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 hover:border-zinc-600 transition-colors"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-lg bg-indigo-600/20 flex items-center justify-center text-indigo-400 font-bold">
                  {client.name.charAt(0).toUpperCase()}
                </div>
                <span className="text-xs text-zinc-500 bg-zinc-800 px-2 py-1 rounded">
                  {client._count.invoices} factur{client._count.invoices !== 1 ? 'en' : 'r'}
                </span>
              </div>
              <h3 className="font-semibold mb-1">{client.name}</h3>
              <div className="flex items-center gap-2 text-zinc-500 text-sm">
                <Mail size={14} />
                <span className="truncate">{client.email}</span>
              </div>
              <div className="mt-4 flex gap-2">
                <Link
                  href={`/dashboard/invoices/upload?clientId=${client.id}`}
                  className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300"
                  onClick={(e) => e.stopPropagation()}
                >
                  <FileText size={12} />
                  Factuur uploaden
                </Link>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
