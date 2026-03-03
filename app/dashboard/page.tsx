import { prisma } from '@/lib/prisma'
import { Users, FileText, Building2, TrendingUp } from 'lucide-react'
import Link from 'next/link'

async function getStats() {
  try {
    const [clientCount, invoiceCount, officeCount, pendingInvoices] = await Promise.all([
      prisma.client.count(),
      prisma.invoice.count(),
      prisma.office.count(),
      prisma.invoice.count({ where: { status: 'pending' } }),
    ])
    const totalAmount = await prisma.invoice.aggregate({
      _sum: { amount: true },
      where: { status: { not: 'rejected' } }
    })
    return { clientCount, invoiceCount, officeCount, pendingInvoices, totalAmount: totalAmount._sum.amount || 0 }
  } catch {
    return { clientCount: 0, invoiceCount: 0, officeCount: 0, pendingInvoices: 0, totalAmount: 0 }
  }
}

async function getRecentInvoices() {
  try {
    return await prisma.invoice.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { client: true }
    })
  } catch {
    return []
  }
}

export default async function DashboardPage() {
  const stats = await getStats()
  const recentInvoices = await getRecentInvoices()

  const statCards = [
    { label: 'Actieve klanten', value: stats.clientCount, icon: Users, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
    { label: 'Facturen totaal', value: stats.invoiceCount, icon: FileText, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { label: 'Te verwerken', value: stats.pendingInvoices, icon: TrendingUp, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { label: 'Kantoren', value: stats.officeCount, icon: Building2, color: 'text-violet-400', bg: 'bg-violet-500/10' },
  ]

  return (
    <div className="p-8 text-white">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-zinc-400 mt-1">Welkom bij Luca — uw AI boekhoudassistent</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((stat) => (
          <div key={stat.label} className="bg-zinc-900 rounded-xl p-5 border border-zinc-800">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-zinc-400">{stat.label}</p>
              <div className={`p-2 rounded-lg ${stat.bg}`}>
                <stat.icon size={18} className={stat.color} />
              </div>
            </div>
            <p className="text-3xl font-bold">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent invoices */}
        <div className="bg-zinc-900 rounded-xl border border-zinc-800 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Recente facturen</h2>
            <Link href="/dashboard/invoices" className="text-sm text-indigo-400 hover:text-indigo-300">
              Alle bekijken →
            </Link>
          </div>
          {recentInvoices.length === 0 ? (
            <div className="text-center py-8 text-zinc-500">
              <FileText size={32} className="mx-auto mb-3 opacity-50" />
              <p className="text-sm">Nog geen facturen</p>
              <Link href="/dashboard/invoices/upload" className="text-indigo-400 text-sm hover:underline mt-2 inline-block">
                Eerste factuur uploaden →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentInvoices.map((inv) => (
                <div key={inv.id} className="flex items-center justify-between py-2 border-b border-zinc-800 last:border-0">
                  <div>
                    <p className="text-sm font-medium">{inv.vendor || 'Onbekende leverancier'}</p>
                    <p className="text-xs text-zinc-500">{inv.client.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">
                      {inv.amount ? `€${inv.amount.toFixed(2)}` : '—'}
                    </p>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      inv.status === 'processed' ? 'bg-emerald-500/20 text-emerald-400' :
                      inv.status === 'pending' ? 'bg-amber-500/20 text-amber-400' :
                      'bg-zinc-700 text-zinc-400'
                    }`}>
                      {inv.status === 'processed' ? 'Verwerkt' : inv.status === 'pending' ? 'Wachten' : inv.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div className="bg-zinc-900 rounded-xl border border-zinc-800 p-6">
          <h2 className="font-semibold mb-4">Snel starten</h2>
          <div className="space-y-3">
            <Link href="/dashboard/invoices/upload" className="flex items-center gap-3 p-3 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 transition-colors border border-indigo-500/20">
              <FileText size={20} className="text-indigo-400" />
              <div>
                <p className="text-sm font-medium text-indigo-300">Factuur uploaden</p>
                <p className="text-xs text-zinc-500">AI verwerkt automatisch</p>
              </div>
            </Link>
            <Link href="/dashboard/clients/new" className="flex items-center gap-3 p-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 transition-colors">
              <Users size={20} className="text-zinc-400" />
              <div>
                <p className="text-sm font-medium">Klant toevoegen</p>
                <p className="text-xs text-zinc-500">Nieuw klantdossier</p>
              </div>
            </Link>
            <Link href="/dashboard/reports" className="flex items-center gap-3 p-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 transition-colors">
              <TrendingUp size={20} className="text-zinc-400" />
              <div>
                <p className="text-sm font-medium">Maandoverzicht genereren</p>
                <p className="text-xs text-zinc-500">PDF per klant</p>
              </div>
            </Link>
            <Link href="/dashboard/office" className="flex items-center gap-3 p-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 transition-colors">
              <Building2 size={20} className="text-zinc-400" />
              <div>
                <p className="text-sm font-medium">Kantoor instellen</p>
                <p className="text-xs text-zinc-500">Logo, naam, huiskleur</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
