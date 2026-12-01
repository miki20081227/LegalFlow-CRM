import { Request, Response } from 'express';
import { prisma } from '../prisma/client';

export class AnalyticsController {
  async getDashboardStats(req: Request, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) return res.status(401).json({ success: false, error: 'Неавторизован' });

      // 1. Дела по статусам
      const casesByStatus = await prisma.case.groupBy({
        by: ['status'],
        _count: { id: true },
      });

      // 2. Дела по месяцам (последние 6 месяцев)
      const now = new Date();
      const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
      
      const casesByMonth = await prisma.case.findMany({
        where: { createdAt: { gte: sixMonthsAgo } },
        select: { createdAt: true },
      });

      const monthsData: Record<string, number> = {};
      const monthNames = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];
      
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = monthNames[d.getMonth()];
        monthsData[key] = 0;
      }
      
      casesByMonth.forEach(c => {
        const key = monthNames[c.createdAt.getMonth()];
        if (monthsData[key] !== undefined) monthsData[key]++;
      });

      const casesByMonthArray = Object.entries(monthsData).map(([name, count]) => ({ name, count }));

      // 3. Загрузка юристов (по assignedTo)
      const lawyersWorkload = await prisma.case.groupBy({
        by: ['assignedToId'],
        _count: { id: true },
        where: { status: { in: ['new', 'active', 'InProgress'] } },
      });

      const lawyersWithNames = await Promise.all(
        lawyersWorkload.map(async (lw) => {
          const user = await prisma.user.findUnique({
            where: { id: lw.assignedToId },
            select: { name: true },
          });
          return { name: user?.name || 'Неизвестный', count: lw._count.id };
        })
      );

      // 4. Общая статистика
      const totalCases = await prisma.case.count();
      const totalClients = await prisma.client.count();
      const totalDocuments = await prisma.document.count();
      const activeCases = await prisma.case.count({ where: { status: { in: ['new', 'active', 'InProgress'] } } });
      const closedCases = await prisma.case.count({ where: { status: { in: ['closed', 'won', 'lost'] } } });

      // 5. Ближайшие дедлайны (следующие 7 дней)
      const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      const upcomingDeadlines = await prisma.case.findMany({
        where: {
          deadline: { gte: now, lte: sevenDaysFromNow },
          status: { in: ['new', 'active', 'InProgress'] },
        },
        select: {
          id: true,
          title: true,
          deadline: true,
          deadlineNote: true,
          client: { select: { name: true } },
        },
        orderBy: { deadline: 'asc' },
        take: 5,
      });

      res.json({
        success: true,
        data: {
          totalCases,
          totalClients,
          totalDocuments,
          activeCases,
          closedCases,
          casesByStatus: casesByStatus.map(s => ({ name: s.status, value: s._count.id })),
          casesByMonth: casesByMonthArray,
          lawyersWorkload: lawyersWithNames,
          upcomingDeadlines,
        },
      });
    } catch (error) {
      console.error('❌ [Analytics] Ошибка:', error);
      res.status(500).json({ success: false, error: error instanceof Error ? error.message : 'Ошибка' });
    }
  }
}

export const analyticsController = new AnalyticsController();
