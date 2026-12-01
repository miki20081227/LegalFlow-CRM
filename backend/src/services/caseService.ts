import { prisma } from '../prisma/client';

export class CaseService {
  async getCasesByLawyer(userId: string) {
    return await prisma.case.findMany({
      where: { assignedToId: userId },
      include: {
        client: { select: { id: true, name: true, type: true } },
        assignedTo: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getCaseById(id: string) {
    return await prisma.case.findUnique({
      where: { id },
      include: { client: true },
    });
  }

  async createCase(data: {
    title: string;
    description?: string;
    status: string;
    deadline?: Date;
    clientId: string;
    assignedToId: string;
  }) {
    return await prisma.case.create({
      data,
      include: {
        client: { select: { id: true, name: true } },
      },
    });
  }

  async updateCase(id: string, data: Partial<{ title: string; description: string; status: string; deadline: Date | null }>) {
    return await prisma.case.update({
      where: { id },
      data,
      include: {
        client: { select: { id: true, name: true } },
      },
    });
  }

  async deleteCase(id: string) {
    await prisma.document.deleteMany({
      where: { caseId: id },
    });
    return await prisma.case.delete({
      where: { id },
    });
  }
}

export const caseService = new CaseService();