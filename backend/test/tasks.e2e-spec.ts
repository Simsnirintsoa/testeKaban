import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/configure-app';
import { PrismaService } from '../src/prisma/prisma.service';

describe('API (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let userId: number;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
    prisma = app.get(PrismaService);
  });

  beforeEach(async () => {
    await prisma.task.deleteMany();
    await prisma.user.deleteMany();
    const user = await prisma.user.create({
      data: { name: 'Test User', email: 'test@example.com' },
    });
    userId = user.id;
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /tasks crée une tâche avec les valeurs par défaut (201)', async () => {
    const response = await request(app.getHttpServer())
      .post('/tasks')
      .send({ title: 'Nouvelle tâche', assigneeId: userId })
      .expect(201);

    expect(response.body).toMatchObject({
      title: 'Nouvelle tâche',
      status: 'TODO',
      priority: 'MEDIUM',
      assignee: { id: userId, name: 'Test User' },
    });
  });

  it('POST /tasks refuse une tâche sans titre (400)', () =>
    request(app.getHttpServer()).post('/tasks').send({}).expect(400));

  it('PATCH /tasks/:id refuse un titre null (400)', async () => {
    const task = await prisma.task.create({ data: { title: 'Tâche' } });

    await request(app.getHttpServer())
      .patch(`/tasks/${task.id}`)
      .send({ title: null })
      .expect(400);
  });

  it('PATCH /tasks/:id retire la personne assignée avec null (200)', async () => {
    const task = await prisma.task.create({
      data: { title: 'Tâche', assigneeId: userId },
    });

    const response = await request(app.getHttpServer())
      .patch(`/tasks/${task.id}`)
      .send({ assigneeId: null })
      .expect(200);

    expect(response.body).toMatchObject({ assigneeId: null, assignee: null });
  });

  it('PATCH /tasks/:id/status déplace la tâche (200)', async () => {
    const task = await prisma.task.create({ data: { title: 'Tâche' } });

    const response = await request(app.getHttpServer())
      .patch(`/tasks/${task.id}/status`)
      .send({ status: 'IN_PROGRESS' })
      .expect(200);

    expect(response.body).toMatchObject({ status: 'IN_PROGRESS' });
  });

  it('GET /tasks combine les filtres et ignore la casse', async () => {
    await prisma.task.createMany({
      data: [
        { title: 'Corriger le Bug', assigneeId: userId },
        { title: 'Bug terminé', assigneeId: userId, status: 'DONE' },
        { title: 'Bug sans personne' },
      ],
    });

    const response = await request(app.getHttpServer())
      .get('/tasks')
      .query({ status: 'TODO', assigneeId: userId, search: 'bug' })
      .expect(200);

    expect(response.body).toHaveLength(1);
    expect(response.body).toMatchObject([{ title: 'Corriger le Bug' }]);
  });

  it('GET /tasks/:id renvoie 404 pour une tâche inconnue', () =>
    request(app.getHttpServer()).get('/tasks/999999').expect(404));

  it('DELETE /tasks/:id supprime la tâche (204)', async () => {
    const task = await prisma.task.create({ data: { title: 'Tâche' } });

    await request(app.getHttpServer()).delete(`/tasks/${task.id}`).expect(204);
    await request(app.getHttpServer()).get(`/tasks/${task.id}`).expect(404);
  });

  it('GET /users renvoie les utilisateurs sans leur e-mail (200)', () =>
    request(app.getHttpServer())
      .get('/users')
      .expect(200)
      .expect([{ id: userId, name: 'Test User' }]));
});
