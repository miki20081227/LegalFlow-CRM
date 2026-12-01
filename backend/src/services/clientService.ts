import { prisma } from '../prisma/client';
import { Client } from '@prisma/client';

export class ClientService {
  // Получить всех клиентов
  async getAllClients() {
    return await prisma.client.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        cases: { select: { id: true, title: true, status: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Получить клиента по ID
  async getClientById(id: string) {
    return await prisma.client.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true } },
        cases: true,
        events: true,
      },
    });
  }

  // Создать нового клиента
  async createClient(data: {
    name: string;
    type: string;
    phone?: string;
    email?: string;
    address?: string;
    userId?: string; // <-- Добавлен знак вопроса
  }) {
    return await prisma.client.create({
      data,
    });
  }

  // Обновить клиента
  async updateClient(id: string, data: Partial<Client>) {
    return await prisma.client.update({
      where: { id },
      data,
    });
  }

  // Удалить клиента
  async deleteClient(id: string) {
    return await prisma.client.delete({
      where: { id },
    });
  }
}

export const clientService = new ClientService();