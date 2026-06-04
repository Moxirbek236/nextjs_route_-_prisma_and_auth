import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const { id } = await params
  const data = await request.json()
  const contact = await prisma.contact.update({
    where: { id, userId: session.id },
    data,
    include: { company: true },
  })

  return NextResponse.json({ contact })
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const { id } = await params
  await prisma.contact.delete({ where: { id, userId: session.id } })
  return NextResponse.json({ success: true })
}