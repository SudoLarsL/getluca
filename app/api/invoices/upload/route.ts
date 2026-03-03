import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'

// Mock AI response wanneer geen OpenAI key beschikbaar is
function mockAIAnalysis(_filename: string) {
  const vendors = ['Albert Heijn', 'Coolblue', 'Bol.com', 'PostNL', 'KPN', 'Ziggo', 'NS Reizigers', 'Jumbo', 'Lidl', 'Action']
  const categories = ['Kantoorkosten', 'Reiskosten', 'Huur', 'Telefonie', 'Internet', 'Boodschappen', 'Abonnement', 'Onderhoud']
  
  const vendor = vendors[Math.floor(Math.random() * vendors.length)]
  const category = categories[Math.floor(Math.random() * categories.length)]
  const amount = Math.round((Math.random() * 500 + 10) * 100) / 100
  const date = new Date()
  date.setDate(date.getDate() - Math.floor(Math.random() * 30))

  return { vendor, category, amount, date: date.toISOString(), confidence: 0.87, mock: true }
}

async function analyzeWithOpenAI(fileBuffer: Buffer, mimeType: string, _filename: string) {
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    return mockAIAnalysis(_filename)
  }

  try {
    const base64 = fileBuffer.toString('base64')
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [{
          role: 'user',
          content: [
            {
              type: 'text',
              text: `Analyseer deze factuur en geef terug in JSON formaat:
{
  "vendor": "naam van de leverancier/verkoper",
  "amount": totaalbedrag als getal (excl BTW indien mogelijk),
  "category": "een van: Kantoorkosten, Reiskosten, Huur, Telefonie, Internet, Marketing, Personeel, Onderhoud, Overig",
  "date": "factuurdatum in ISO formaat",
  "confidence": getal 0-1
}
Geef alleen JSON terug, geen uitleg.`
            },
            {
              type: 'image_url',
              image_url: {
                url: `data:${mimeType};base64,${base64}`,
                detail: 'low'
              }
            }
          ]
        }],
        max_tokens: 300,
        response_format: { type: 'json_object' }
      })
    })
    const data = await res.json()
    const content = data.choices?.[0]?.message?.content
    return content ? JSON.parse(content) : mockAIAnalysis(_filename)
  } catch {
    return mockAIAnalysis(_filename)
  }
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const file = formData.get('file') as File | null
    const clientId = formData.get('clientId') as string | null

    if (!file || !clientId) {
      return NextResponse.json({ error: 'Bestand en klant zijn verplicht' }, { status: 400 })
    }

    // Validate client exists
    const client = await prisma.client.findUnique({ where: { id: clientId } })
    if (!client) {
      return NextResponse.json({ error: 'Klant niet gevonden' }, { status: 404 })
    }

    // Save file
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'invoices')
    await mkdir(uploadsDir, { recursive: true })
    const ext = file.name.split('.').pop() || 'bin'
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
    await writeFile(path.join(uploadsDir, filename), buffer)
    const fileUrl = `/uploads/invoices/${filename}`

    // AI analysis
    const aiResult = await analyzeWithOpenAI(buffer, file.type, file.name)

    // Save invoice
    const invoice = await prisma.invoice.create({
      data: {
        clientId,
        fileUrl,
        vendor: aiResult.vendor || null,
        amount: aiResult.amount || null,
        category: aiResult.category || null,
        date: aiResult.date ? new Date(aiResult.date) : null,
        status: 'processed',
        rawResponse: aiResult,
      }
    })

    return NextResponse.json({
      ...invoice,
      vendor: aiResult.vendor,
      amount: aiResult.amount,
      category: aiResult.category,
      mock: aiResult.mock || false,
    }, { status: 201 })
  } catch (error: unknown) {
    console.error('Upload error:', error)
    const msg = error instanceof Error ? error.message : 'Onbekende fout'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
