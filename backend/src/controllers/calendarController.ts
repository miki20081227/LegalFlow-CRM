import { Request, Response } from 'express';
import { prisma } from '../prisma/client';

export class CalendarController {
  async getDeadlines(req: Request, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) return res.status(401).json({ success: false, error: 'Неавторизован' });

      const { year, month } = req.query;
      const y = parseInt(year as string) || new Date().getFullYear();
      const m = parseInt(month as string) || new Date().getMonth() + 1;

      // Первый и последний день месяца
      const firstDay = new Date(y, m - 1, 1);
      const lastDay = new Date(y, m, 0);

      // Получаем все дела с дедлайнами в этом месяце
      const cases = await prisma.case.findMany({
        where: {
          deadline: {
            gte: firstDay,
            lte: lastDay,
          },
        },
        select: {
          id: true,
          title: true,
          deadline: true,
          deadlineNote: true,
          status: true,
          client: { select: { name: true } },
        },
        orderBy: { deadline: 'asc' },
      });

      // Группируем по дням
      const deadlinesByDay: Record<number, any[]> = {};
      cases.forEach(c => {
        if (!c.deadline) return;
        const day = new Date(c.deadline).getDate();
        if (!deadlinesByDay[day]) deadlinesByDay[day] = [];
        deadlinesByDay[day].push(c);
      });

      res.json({
        success: true,
        data: {
          year: y,
          month: m,
          deadlinesByDay,
          total: cases.length,
        },
      });
    } catch (error) {
      console.error('❌ [Calendar] Ошибка:', error);
      res.status(500).json({ success: false, error: error instanceof Error ? error.message : 'Ошибка' });
    }
  }
}

export const calendarController = new CalendarController();
