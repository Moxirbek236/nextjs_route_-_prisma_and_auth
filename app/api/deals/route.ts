import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const stage = searchParams.get('stage')

  const deals = await prisma.deal.findMany({
    where: {
      userId: session.id,
      ...(stage ? { stage } : {}),
    },
    include: { contact: true, company: true },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ deals })
}

export async function POST(request: Request) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const data = await request.json()
  const deal = await prisma.deal.create({
    data: { ...data, userId: session.id },
    include: { contact: true, company: true },
  })

  return NextResponse.json({ deal }, { status: 201 })
}