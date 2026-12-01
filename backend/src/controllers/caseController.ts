import { Request, Response } from 'express';
import { prisma } from '../prisma/client';

export class CaseController {
  // GET /api/cases
  async getAll(req: Request, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) return res.status(401).json({ success: false, error: 'Неавторизован' });

      const cases = await prisma.case.findMany({
        include: { client: true, assignedTo: true },
        orderBy: { createdAt: 'desc' },
      });

      res.json({ success: true, data: cases });
    } catch (error) {
      res.status(500).json({ success: false, error: error instanceof Error ? error.message : 'Ошибка' });
    }
  }

  // GET /api/cases/:id
  async getOne(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;
      if (!userId) return res.status(401).json({ success: false, error: 'Неавторизован' });

      const caseData = await prisma.case.findUnique({
        where: { id },
        include: { client: true, assignedTo: true },
      });

      if (!caseData) return res.status(404).json({ success: false, error: 'Дело не найдено' });

      res.json({ success: true, data: caseData });
    } catch (error) {
      res.status(500).json({ success: false, error: error instanceof Error ? error.message : 'Ошибка' });
    }
  }

  // POST /api/cases
  async create(req: Request, res: Response) {
    try {
      const { title, description, status, clientId, deadline, deadlineNote } = req.body;
      const userId = req.user?.userId;

      if (!title || !clientId) {
        return res.status(400).json({ success: false, error: 'Название и клиент обязательны' });
      }
      if (!userId) return res.status(401).json({ success: false, error: 'Неавторизован' });

      const newCase = await prisma.case.create({
        data: {
          title,
          description: description || null,
          status: status || 'new',
          clientId,
          assignedToId: userId,
          deadline: deadline ? new Date(deadline) : null,
          deadlineNote: deadlineNote || null,
        },
        include: { client: true },
      });

      res.status(201).json({ success: true, data: newCase });
    } catch (error) {
      res.status(500).json({ success: false, error: error instanceof Error ? error.message : 'Ошибка создания' });
    }
  }

  // PUT /api/cases/:id
  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { title, description, status, clientId, deadline, deadlineNote } = req.body;
      const userId = req.user?.userId;

      if (!userId) return res.status(401).json({ success: false, error: 'Неавторизован' });

      const updatedCase = await prisma.case.update({
        where: { id },
        data: {
          ...(title && { title }),
          ...(description !== undefined && { description }),
          ...(status && { status }),
          ...(clientId && { clientId }),
          ...(deadline && { deadline: new Date(deadline) }),
          ...(deadlineNote !== undefined && { deadlineNote }),
        },
        include: { client: true },
      });

      res.json({ success: true, data: updatedCase });
    } catch (error) {
      res.status(500).json({ success: false, error: error instanceof Error ? error.message : 'Ошибка обновления' });
    }
  }

  // DELETE /api/cases/:id
  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      if (!userId) return res.status(401).json({ success: false, error: 'Неавторизован' });

      await prisma.case.delete({ where: { id } });

      res.json({ success: true, message: 'Дело удалено' });
    } catch (error) {
      res.status(500).json({ success: false, error: error instanceof Error ? error.message : 'Ошибка удаления' });
    }
  }
}

export const caseController = new CaseController();
