import { Request, Response } from 'express';
import { prisma } from '../prisma/client';

export class SearchController {
  async search(req: Request, res: Response) {
    try {
      const { query } = req.query;
      const userId = req.user?.userId;

      if (!query || typeof query !== 'string' || query.length < 2) {
        return res.json({ success: true, data: { cases: [], clients: [], documents: [] } });
      }

      if (!userId) return res.status(401).json({ success: false, error: 'Неавторизован' });

      const searchTerm = query.trim();

      // Параллельный поиск по всем сущностям
      const [cases, clients, documents] = await Promise.all([
        // Поиск по делам
        prisma.case.findMany({
          where: {
            OR: [
              { title: { contains: searchTerm, mode: 'insensitive' } },
              { description: { contains: searchTerm, mode: 'insensitive' } },
            ],
          },
          include: { client: true },
          take: 10,
          orderBy: { updatedAt: 'desc' },
        }),

        // Поиск по клиентам
        prisma.client.findMany({
          where: {
            OR: [
              { name: { contains: searchTerm, mode: 'insensitive' } },
              { email: { contains: searchTerm, mode: 'insensitive' } },
              { phone: { contains: searchTerm, mode: 'insensitive' } },
            ],
          },
          take: 10,
          orderBy: { updatedAt: 'desc' },
        }),

        // Поиск по документам
        prisma.document.findMany({
          where: {
            OR: [
              { name: { contains: searchTerm, mode: 'insensitive' } },
              { case: { title: { contains: searchTerm, mode: 'insensitive' } } },
            ],
          },
          include: { case: true },
          take: 10,
          orderBy: { updatedAt: 'desc' },
        }),
      ]);

      res.json({
        success: true,
        data: {
          cases,
          clients,
          documents,
          total: cases.length + clients.length + documents.length,
        },
      });
    } catch (error) {
      console.error('❌ [Search] Ошибка:', error);
      res.status(500).json({ success: false, error: error instanceof Error ? error.message : 'Ошибка поиска' });
    }
  }
}

export const searchController = new SearchController();
