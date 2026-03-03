import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const office = await prisma.office.findFirst()
    return NextResponse.json(office || {})
  } catch {
    return NextResponse.json({})
  }
}

export async function POST(req: NextRequest) {
  try {
    const { name, brandColor, logoUrl } = await req.json()
    const office = await prisma.office.create({
      data: {
        name,
        brandColor: brandColor || '#6366f1',
        logoUrl: logoUrl || null,
      }
    })
    return NextResponse.json(office, { status: 201 })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Fout'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { name, brandColor, logoUrl } = await req.json()
    let office = await prisma.office.findFirst()
    if (office) {
      office = await prisma.office.update({
        where: { id: office.id },
        data: {
          name,
          brandColor: brandColor || '#6366f1',
          logoUrl: logoUrl || null,
        }
      })
    } else {
      office = await prisma.office.create({
        data: {
          name,
          brandColor: brandColor || '#6366f1',
          logoUrl: logoUrl || null,
        }
      })
    }
    return NextResponse.json(office)
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Fout'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
