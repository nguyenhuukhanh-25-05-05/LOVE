import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const email = process.argv[2]?.trim()
  if (!email) throw new Error('Cách dùng: npx tsx prisma/seed-admin.ts email@example.com')

  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) throw new Error('Tài khoản này chưa đăng ký.')

  await prisma.user.update({ where: { id: user.id }, data: { role: 'admin' } })
  console.log(`Đã cấp quyền quản trị cho ${user.email}.`)
}

main()
  .catch((error) => {
    console.error(error.message)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
