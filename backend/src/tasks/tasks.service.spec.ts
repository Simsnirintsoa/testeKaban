import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { TasksService } from './tasks.service';

describe('TasksService', () => {
  const prisma = {
    task: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    user: { findUnique: jest.fn() },
  };
  let service: TasksService;

  beforeEach(async () => {
    jest.resetAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [TasksService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = moduleRef.get(TasksService);
  });

  describe('findAll', () => {
    it('construit le filtre à partir des paramètres reçus', async () => {
      await service.findAll({ status: 'TODO', assigneeId: 2, search: 'bug' });

      expect(prisma.task.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            status: 'TODO',
            assigneeId: 2,
            title: { contains: 'bug' },
          },
        }),
      );
    });

    it('ne filtre pas sur le titre quand la recherche est vide', async () => {
      await service.findAll({ search: '' });

      expect(prisma.task.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { title: undefined } }),
      );
    });
  });

  describe('findOne', () => {
    it("lève NotFoundException si la tâche n'existe pas", async () => {
      prisma.task.findUnique.mockResolvedValue(null);

      await expect(service.findOne(42)).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it("lève BadRequestException si la personne assignée n'existe pas", async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        service.create({ title: 'Tâche', assigneeId: 99 }),
      ).rejects.toThrow(BadRequestException);
      expect(prisma.task.create).not.toHaveBeenCalled();
    });

    it('accepte une tâche assignée à personne', async () => {
      await service.create({ title: 'Tâche', assigneeId: null });

      expect(prisma.user.findUnique).not.toHaveBeenCalled();
      expect(prisma.task.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: { title: 'Tâche', assigneeId: null } }),
      );
    });
  });

  describe('updateStatus', () => {
    it('met à jour uniquement le statut', async () => {
      prisma.task.findUnique.mockResolvedValue({ id: 1, status: 'TODO' });

      await service.updateStatus(1, 'DONE');

      expect(prisma.task.update).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: 1 }, data: { status: 'DONE' } }),
      );
    });
  });

  describe('remove', () => {
    it("ne supprime rien si la tâche n'existe pas", async () => {
      prisma.task.findUnique.mockResolvedValue(null);

      await expect(service.remove(42)).rejects.toThrow(NotFoundException);
      expect(prisma.task.delete).not.toHaveBeenCalled();
    });
  });
});
