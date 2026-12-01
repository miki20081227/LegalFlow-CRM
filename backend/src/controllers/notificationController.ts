import { Request, Response } from 'express';
import { prisma } from '../prisma/client';

export class NotificationController {
  async getNotifications(req: Request, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) return res.status(401).json({ success: false, error: 'Неавторизован' });

      const notifications: any[] = [];
      const now = new Date();
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

      // 1. Новые дела (за последние 7 дней)
      const recentCases = await prisma.case.findMany({
        where: { createdAt: { gte: sevenDaysAgo } },
        orderBy: { createdAt: 'desc' },
        take: 3,
        select: { id: true, title: true, createdAt: true }
      });
      recentCases.forEach(c => {
        notifications.push({
          id: 'case_' + c.id,
          type: 'case',
          icon: '⚖️',
          title: 'Новое дело',
          text: c.title,
          time: c.createdAt.toISOString(),
          read: false
        });
      });

      // 2. Новые документы (за последние 24 часа)
      const recentDocs = await prisma.document.findMany({
        where: { createdAt: { gte: oneDayAgo } },
        orderBy: { createdAt: 'desc' },
        take: 3,
        select: { id: true, name: true, createdAt: true }
      });
      recentDocs.forEach(d => {
        notifications.push({
          id: 'doc_' + d.id,
          type: 'document',
          icon: '📄',
          title: 'Загружен документ',
          text: d.name,
          time: d.createdAt.toISOString(),
          read: false
        });
      });

      // 3. УМНЫЕ ДЕДЛАЙНЫ (ближайшие 7 дней или просроченные)
      const expiringCases = await prisma.case.findMany({
        where: {
          deadline: { not: null, lte: sevenDaysFromNow },
          // Убираем фильтр по статусу — если есть дедлайн, значит дело активно
          // status: { in: ['new', 'active'] } // Старый фильтр не работал с регистрами
        },
        select: { id: true, title: true, deadline: true, deadlineNote: true, status: true }
      });

      expiringCases.forEach(c => {
        if (!c.deadline) return;
        const deadlineDate = new Date(c.deadline);
        const daysLeft = Math.ceil((deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        
        let icon = '⏰';
        let title = '';
        
        if (daysLeft < 0) {
          icon = '🚨';
          title = 'ПРОСРОЧЕНО на ' + Math.abs(daysLeft) + ' дн.!';
        } else if (daysLeft === 0) {
          icon = '🚨';
          title = 'Дедлайн СЕГОДНЯ!';
        } else if (daysLeft === 1) {
          icon = '🚨';
          title = 'Дедлайн ЗАВТРА!';
        } else {
          icon = '⏰';
          title = 'Дедлайн через ' + daysLeft + ' дн.';
        }

        notifications.push({
          id: 'deadline_' + c.id,
          type: 'deadline',
          icon: icon,
          title: title,
          text: c.title + (c.deadlineNote ? ' — ' + c.deadlineNote : ''),
          time: deadlineDate.toISOString(),
          read: false,
          priority: daysLeft <= 1 ? 'urgent' : 'normal'
        });
      });

      // 4. Системное приветствие
      notifications.push({
        id: 'sys_welcome',
        type: 'system',
        icon: '🤖',
        title: 'AI-ассистент готов',
        text: 'Задайте вопрос по законодательству или загрузите документ для анализа.',
        time: now.toISOString(),
        read: true
      });

      // Сортируем: сначала срочные дедлайны, потом по времени
      notifications.sort((a, b) => {
        if (a.priority === 'urgent' && b.priority !== 'urgent') return -1;
        if (b.priority === 'urgent' && a.priority !== 'urgent') return 1;
        return new Date(b.time).getTime() - new Date(a.time).getTime();
      });

      res.json({ success: true, data: notifications });
    } catch (error) {
      console.error('❌ [Notifications] Ошибка:', error);
      res.status(500).json({ success: false, error: error instanceof Error ? error.message : 'Ошибка' });
    }
  }
}

export const notificationController = new NotificationController();
