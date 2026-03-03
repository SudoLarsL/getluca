import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const clientId = searchParams.get('clientId')
  const month = parseInt(searchParams.get('month') || '1')
  const year = parseInt(searchParams.get('year') || '2026')

  if (!clientId) {
    return NextResponse.json({ error: 'clientId verplicht' }, { status: 400 })
  }

  const startDate = new Date(year, month - 1, 1)
  const endDate = new Date(year, month, 0, 23, 59, 59)

  try {
    const invoices = await prisma.invoice.findMany({
      where: {
        clientId,
        date: { gte: startDate, lte: endDate }
      }
    })

    const total = invoices.reduce((sum, inv) => sum + (inv.amount || 0), 0)
    const byCategory: Record<string, number> = {}
    invoices.forEach(inv => {
      const cat = inv.category || 'Overig'
      byCategory[cat] = (byCategory[cat] || 0) + (inv.amount || 0)
    })

    return NextResponse.json({ count: invoices.length, total, byCategory })
  } catch {
    return NextResponse.json({ count: 0, total: 0, byCategory: {} })
  }
}
