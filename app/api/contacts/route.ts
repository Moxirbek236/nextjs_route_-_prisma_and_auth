import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const search = searchParams.get('search') || ''

  const contacts = await prisma.contact.findMany({
    where: {
      userId: session.id,
      OR: search
        ? [
            { firstName: { contains: search, mode: 'insensitive' } },
            { lastName: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
          ]
        : undefined,
    },
    include: { company: true },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ contacts })
}

export async function POST(request: Request) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const data = await request.json()
  const contact = await prisma.contact.create({
    data: { ...data, userId: session.id },
    include: { company: true },
  })

  return NextResponse.json({ contact }, { status: 201 })
}