import { Prisma, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const users: Prisma.UserCreateInput[] = [
  { name: 'Rasoa be', email: 'rasoa@gmail.com' },
  { name: 'Rakoto malal', email: 'rakoto@gmail.com' },
  { name: 'Bri bri', email: 'bri@gmail.com' },
  { name: 'Andria be', email: 'andria@gmail.com' },
];

const tasks: Prisma.TaskCreateInput[] = [
  {
    title: 'Préparer la maquette',
    description: 'Dessiner le tableau pour les écrans mobile et bureau.',
    status: 'DONE',
    priority: 'LOW',
    assignee: { connect: { email: 'rasoa@gmail.com' } },
  },
  {
    title: "Développer l'API des tâches",
    description: 'Routes REST, validation et gestion des erreurs.',
    status: 'IN_PROGRESS',
    priority: 'HIGH',
    assignee: { connect: { email: 'rakoto@gmail.com' } },
  },
  { title: 'Rédiger la documentation' },
];

async function main() {
  // L'upsert sur l'e-mail permet de relancer le seed sans créer de doublons.
  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: { name: user.name },
      create: user,
    });
  }

  // Les tâches n'ont pas de clé naturelle : on ne remplit qu'une table vide.
  if ((await prisma.task.count()) === 0) {
    for (const task of tasks) {
      await prisma.task.create({ data: task });
    }
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
