import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Hidden test account
  const hashedPassword = await bcrypt.hash('T*qpWO7v4V', 12)
  await prisma.user.upsert({
    where: { email: 'abacus-8c785b1b@example.com' },
    update: {},
    create: {
      email: 'abacus-8c785b1b@example.com',
      name: 'Test Admin',
      password: hashedPassword,
    },
  })

  console.log('Seed tamamland\u0131')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
