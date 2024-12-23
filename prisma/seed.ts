import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  await prisma.user.upsert({
    where: { email: 'matheuscardozo4@gmail.com' },
    update: {},
    create: {
      document: '105.682.609-61',
      email: 'matheuscardozo4@gmail.com',
      name: 'Matheus Caldeira',
      password: '102030',
      phone: '+5541995245271',
      is_admin: true,
    },
  });
}
main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    await prisma.$disconnect();
    throw e;
  });
