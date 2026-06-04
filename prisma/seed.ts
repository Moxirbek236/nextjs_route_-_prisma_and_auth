import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import bcrypt from 'bcryptjs'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! })
const prisma = new PrismaClient({ adapter })

async function main() {
  const hashedPassword = await bcrypt.hash('admin123', 12)

  const admin = await prisma.user.upsert({
    where: { email: 'admin@crm.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@crm.com',
      password: hashedPassword,
      role: 'admin',
      companies: {
        create: [
          { name: 'Tech Corp', website: 'https://techcorp.com', phone: '+998901234567', email: 'info@techcorp.com', industry: 'Technology' },
          { name: 'Design Studio', website: 'https://designstudio.com', phone: '+998902345678', industry: 'Design' },
        ],
      },
    },
    include: { companies: true },
  })

  const contact1 = await prisma.contact.create({
    data: {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@techcorp.com',
      phone: '+998903456789',
      position: 'CEO',
      companyId: admin.companies[0].id,
      userId: admin.id,
    },
  })

  const contact2 = await prisma.contact.create({
    data: {
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane@designstudio.com',
      phone: '+998904567890',
      position: 'Designer',
      companyId: admin.companies[1].id,
      userId: admin.id,
    },
  })

  await prisma.deal.create({
    data: {
      title: 'Website Redesign',
      value: 15000,
      stage: 'proposal',
      probability: 60,
      contactId: contact1.id,
      companyId: admin.companies[0].id,
      userId: admin.id,
    },
  })

  await prisma.deal.create({
    data: {
      title: 'Mobile App Development',
      value: 45000,
      stage: 'negotiation',
      probability: 80,
      contactId: contact2.id,
      companyId: admin.companies[1].id,
      userId: admin.id,
    },
  })

  await prisma.task.create({
    data: {
      title: 'Send proposal to Tech Corp',
      description: 'Prepare and send the proposal for website redesign',
      status: 'in_progress',
      priority: 'high',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      userId: admin.id,
    },
  })

  await prisma.task.create({
    data: {
      title: 'Follow up with Design Studio',
      description: 'Call Jane about the mobile app project',
      status: 'todo',
      priority: 'medium',
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      userId: admin.id,
    },
  })

  console.log('✅ Seed completed successfully!')
  console.log('🔑 Admin login: admin@crm.com / admin123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })