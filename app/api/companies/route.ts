import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const search = searchParams.get('search') || ''

  const companies = await prisma.company.findMany({
    where: {
      userId: session.id,
      OR: search
        ? [
            { name: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
          ]
        : undefined,
    },
    include: { _count: { select: { contacts: true, deals: true } } },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ companies })
}

export async function POST(request: Request) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const data = await request.json()
  const company = await prisma.company.create({
    data: { ...data, userId: session.id },
  })

  return NextResponse.json({ company }, { status: 201 })
}