const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');


  const users = await Promise.all([
    prisma.user.create({
      data: {
        email: 'admin@example.com',
        password: await bcrypt.hash('password123', 10),
        name: 'Admin User',
      },
    }),
    prisma.user.create({
      data: {
        email: 'user@example.com',
        password: await bcrypt.hash('password123', 10),
        name: 'Regular User',
      },
    }),
  ]);

  console.log('Seed completed successfully');
  console.log('Created users:', users);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
