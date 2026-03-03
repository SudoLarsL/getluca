import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

const MONTHS = [
  'Januari', 'Februari', 'Maart', 'April', 'Mei', 'Juni',
  'Juli', 'Augustus', 'September', 'Oktober', 'November', 'December'
]

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const clientId = searchParams.get('clientId')
  const month = parseInt(searchParams.get('month') || '1')
  const year = parseInt(searchParams.get('year') || '2026')

  if (!clientId) {
    return NextResponse.json({ error: 'clientId verplicht' }, { status: 400 })
  }

  try {
    const client = await prisma.client.findUnique({
      where: { id: clientId },
      include: { office: true }
    })
    if (!client) return NextResponse.json({ error: 'Klant niet gevonden' }, { status: 404 })

    const startDate = new Date(year, month - 1, 1)
    const endDate = new Date(year, month, 0, 23, 59, 59)

    const invoices = await prisma.invoice.findMany({
      where: { clientId, date: { gte: startDate, lte: endDate } },
      orderBy: { date: 'asc' }
    })

    const total = invoices.reduce((sum, inv) => sum + (inv.amount || 0), 0)
    const byCategory: Record<string, number> = {}
    invoices.forEach(inv => {
      const cat = inv.category || 'Overig'
      byCategory[cat] = (byCategory[cat] || 0) + (inv.amount || 0)
    })

    const brandColor = client.office.brandColor || '#6366f1'
    const monthName = MONTHS[month - 1]

    // Generate simple PDF-like HTML and convert — or use react-pdf
    // Using a simple HTML-based PDF for now via html string
    const htmlContent = generatePDFHtml({
      client: client.name,
      email: client.email,
      office: client.office.name,
      brandColor,
      month: monthName,
      year,
      invoices,
      total,
      byCategory,
    })

    // Return as HTML for now, browser can print to PDF
    // For proper PDF, react-pdf renderer is used in production
    return new NextResponse(htmlContent, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Disposition': `inline; filename="luca-overzicht-${client.name}-${monthName}-${year}.html"`,
      }
    })
  } catch (error: unknown) {
    console.error(error)
    return NextResponse.json({ error: 'PDF genereren mislukt' }, { status: 500 })
  }
}

interface Invoice {
  id: string
  vendor: string | null
  amount: number | null
  category: string | null
  date: Date | null
  status: string
}

function generatePDFHtml(data: {
  client: string
  email: string
  office: string
  brandColor: string
  month: string
  year: number
  invoices: Invoice[]
  total: number
  byCategory: Record<string, number>
}) {
  const rows = data.invoices.map(inv => `
    <tr>
      <td>${inv.date ? new Date(inv.date).toLocaleDateString('nl-NL') : '—'}</td>
      <td>${inv.vendor || '—'}</td>
      <td>${inv.category || '—'}</td>
      <td style="text-align:right">€${(inv.amount || 0).toFixed(2)}</td>
    </tr>
  `).join('')

  const categoryRows = Object.entries(data.byCategory).map(([cat, amt]) => `
    <tr>
      <td>${cat}</td>
      <td style="text-align:right">€${Number(amt).toFixed(2)}</td>
    </tr>
  `).join('')

  return `<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="UTF-8">
<title>Maandoverzicht ${data.month} ${data.year} — ${data.client}</title>
<style>
  @page { margin: 2cm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #1a1a2e; font-size: 13px; line-height: 1.6; }
  .header { background: ${data.brandColor}; color: white; padding: 32px; border-radius: 12px; margin-bottom: 32px; display: flex; justify-content: space-between; align-items: flex-start; }
  .header h1 { font-size: 28px; font-weight: 700; margin-bottom: 4px; }
  .header p { opacity: 0.85; font-size: 14px; }
  .header-right { text-align: right; }
  .logo-circle { width: 56px; height: 56px; border-radius: 14px; background: rgba(255,255,255,0.25); display: flex; align-items: center; justify-content: center; font-size: 28px; font-weight: 800; margin-bottom: 8px; margin-left: auto; }
  .section { margin-bottom: 24px; }
  .section-title { font-size: 14px; font-weight: 600; color: ${data.brandColor}; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 12px; border-bottom: 2px solid ${data.brandColor}20; padding-bottom: 6px; }
  .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 24px; }
  .meta-card { background: #f8f9ff; border-radius: 8px; padding: 16px; border: 1px solid #e2e5f5; }
  .meta-card .label { font-size: 11px; color: #6b7280; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px; }
  .meta-card .value { font-size: 24px; font-weight: 700; color: #111; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; }
  th { background: #f3f4f6; text-align: left; padding: 10px 12px; font-weight: 600; color: #6b7280; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; }
  td { padding: 10px 12px; border-bottom: 1px solid #f0f0f0; }
  tr:last-child td { border-bottom: none; }
  .total-row { font-weight: 700; font-size: 14px; background: ${data.brandColor}10; }
  .badge { display: inline-block; padding: 2px 8px; border-radius: 20px; background: ${data.brandColor}20; color: ${data.brandColor}; font-size: 10px; font-weight: 600; }
  .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; display: flex; justify-content: space-between; font-size: 11px; color: #9ca3af; }
  @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
</style>
</head>
<body>

<div class="header">
  <div>
    <div style="font-size:12px;opacity:0.75;margin-bottom:8px;text-transform:uppercase;letter-spacing:0.1em">${data.office}</div>
    <h1>Maandoverzicht</h1>
    <p>${data.month} ${data.year}</p>
  </div>
  <div class="header-right">
    <div class="logo-circle">${data.office.charAt(0)}</div>
    <div style="font-size:11px;opacity:0.75">Gegenereerd door Luca</div>
    <div style="font-size:11px;opacity:0.75">${new Date().toLocaleDateString('nl-NL')}</div>
  </div>
</div>

<div class="section">
  <div class="section-title">Klantgegevens</div>
  <p><strong>${data.client}</strong></p>
  <p style="color:#6b7280">${data.email}</p>
</div>

<div class="meta-grid">
  <div class="meta-card">
    <div class="label">Aantal facturen</div>
    <div class="value">${data.invoices.length}</div>
  </div>
  <div class="meta-card">
    <div class="label">Totaalbedrag</div>
    <div class="value" style="color:${data.brandColor}">€${data.total.toFixed(2)}</div>
  </div>
</div>

<div class="section">
  <div class="section-title">Per categorie</div>
  <table>
    <thead><tr><th>Categorie</th><th style="text-align:right">Bedrag</th></tr></thead>
    <tbody>
      ${categoryRows}
      <tr class="total-row">
        <td>Totaal</td>
        <td style="text-align:right">€${data.total.toFixed(2)}</td>
      </tr>
    </tbody>
  </table>
</div>

<div class="section">
  <div class="section-title">Factuurdetails</div>
  ${data.invoices.length === 0 ? '<p style="color:#9ca3af;text-align:center;padding:20px">Geen facturen in deze periode</p>' : `
  <table>
    <thead><tr><th>Datum</th><th>Leverancier</th><th>Categorie</th><th style="text-align:right">Bedrag</th></tr></thead>
    <tbody>
      ${rows}
      <tr class="total-row">
        <td colspan="3"><strong>Totaal</strong></td>
        <td style="text-align:right"><strong>€${data.total.toFixed(2)}</strong></td>
      </tr>
    </tbody>
  </table>`}
</div>

<div class="footer">
  <span>Luca AI Platform — ${data.office}</span>
  <span>Vertrouwelijk document</span>
  <span>${new Date().toLocaleDateString('nl-NL')}</span>
</div>

</body>
</html>`
}
