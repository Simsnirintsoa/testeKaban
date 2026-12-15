import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, TaskStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { QueryTasksDto } from './dto/query-tasks.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

const withAssignee = {
  assignee: { select: { id: true, name: true } },
} satisfies Prisma.TaskInclude;

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  findAll({ status, assigneeId, search }: QueryTasksDto) {
    return this.prisma.task.findMany({
      // Prisma ignore les filtres dont la valeur est undefined.
      where: {
        status,
        assigneeId,
        title: search ? { contains: search } : undefined,
      },
      include: withAssignee,
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: withAssignee,
    });
    if (!task) {
      throw new NotFoundException(`Task ${id} not found`);
    }
    return task;
  }

  async create(dto: CreateTaskDto) {
    await this.assertAssigneeExists(dto.assigneeId);
    return this.prisma.task.create({ data: dto, include: withAssignee });
  }

  async update(id: number, dto: UpdateTaskDto) {
    await this.findOne(id);
    await this.assertAssigneeExists(dto.assigneeId);
    return this.prisma.task.update({
      where: { id },
      data: dto,
      include: withAssignee,
    });
  }

  async updateStatus(id: number, status: TaskStatus) {
    await this.findOne(id);
    return this.prisma.task.update({
      where: { id },
      data: { status },
      include: withAssignee,
    });
  }

  async remove(id: number): Promise<void> {
    await this.findOne(id);
    await this.prisma.task.delete({ where: { id } });
  }

  private async assertAssigneeExists(assigneeId?: number | null) {
    if (assigneeId === undefined || assigneeId === null) return;

    const user = await this.prisma.user.findUnique({
      where: { id: assigneeId },
    });
    if (!user) {
      throw new BadRequestException(`User ${assigneeId} does not exist`);
    }
  }
}
