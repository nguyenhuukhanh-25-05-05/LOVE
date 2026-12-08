import { prisma } from '../src/server/db.js'

async function main() {
  const email = process.argv[2]?.trim().toLowerCase()
  if (!email) throw new Error('Cách dùng: npx tsx prisma/check-role.ts email@example.com')

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, role: true }
  })
  console.log(JSON.stringify(user))
}

main().finally(() => prisma.$disconnect())
