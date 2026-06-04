import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const status = searchParams.get('status')

  const tasks = await prisma.task.findMany({
    where: {
      userId: session.id,
      ...(status ? { status } : {}),
    },
    orderBy: [{ status: 'asc' }, { dueDate: 'asc' }],
  })

  return NextResponse.json({ tasks })
}

export async function POST(request: Request) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const data = await request.json()
  const task = await prisma.task.create({
    data: { ...data, userId: session.id },
  })

  return NextResponse.json({ task }, { status: 201 })
}