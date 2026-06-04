import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
  }

  const [
    totalContacts,
    totalCompanies,
    totalDeals,
    totalTasks,
    dealsByStage,
    recentDeals,
    tasksByStatus,
    monthlyRevenue,
  ] = await Promise.all([
    prisma.contact.count({ where: { userId: session.id } }),
    prisma.company.count({ where: { userId: session.id } }),
    prisma.deal.count({ where: { userId: session.id } }),
    prisma.task.count({ where: { userId: session.id } }),
    prisma.deal.groupBy({
      by: ['stage'],
      where: { userId: session.id },
      _count: { id: true },
      _sum: { value: true },
    }),
    prisma.deal.findMany({
      where: { userId: session.id },
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: { contact: true, company: true },
    }),
    prisma.task.groupBy({
      by: ['status'],
      where: { userId: session.id },
      _count: { id: true },
    }),
    prisma.deal.aggregate({
      where: { userId: session.id, stage: 'closed_won' },
      _sum: { value: true },
    }),
  ])

  const pipelineValue = dealsByStage.reduce((sum, s) => sum + (s._sum.value || 0), 0)

  return NextResponse.json({
    stats: {
      totalContacts,
      totalCompanies,
      totalDeals,
      totalTasks,
      pipelineValue,
      wonRevenue: monthlyRevenue._sum.value || 0,
    },
    dealsByStage: dealsByStage.map((d) => ({
      stage: d.stage,
      count: d._count.id,
      value: d._sum.value || 0,
    })),
    recentDeals,
    tasksByStatus: tasksByStatus.map((t) => ({
      status: t.status,
      count: t._count.id,
    })),
  })
}