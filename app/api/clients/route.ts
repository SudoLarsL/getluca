import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const clients = await prisma.client.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, email: true, createdAt: true }
    })
    return NextResponse.json(clients)
  } catch {
    return NextResponse.json({ error: 'Fout bij ophalen klanten' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const { name, email } = await req.json()
    if (!name || !email) {
      return NextResponse.json({ error: 'Naam en e-mail zijn verplicht' }, { status: 400 })
    }

    // Get or create default office
    let office = await prisma.office.findFirst()
    if (!office) {
      office = await prisma.office.create({
        data: { name: 'Mijn Kantoor', brandColor: '#6366f1' }
      })
    }

    const client = await prisma.client.create({
      data: { name, email, officeId: office.id }
    })
    return NextResponse.json(client, { status: 201 })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Onbekende fout'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
