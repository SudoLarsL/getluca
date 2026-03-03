import { prisma } from '@/lib/prisma'
import Sidebar from '@/components/Sidebar'

async function getOffice() {
  try {
    const office = await prisma.office.findFirst({
      orderBy: { createdAt: 'asc' }
    })
    return office
  } catch {
    return null
  }
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const office = await getOffice()

  return (
    <div className="flex min-h-screen bg-zinc-950">
      <Sidebar
        officeName={office?.name || 'Luca Demo'}
        brandColor={office?.brandColor || '#6366f1'}
        logoUrl={office?.logoUrl || undefined}
      />
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}
