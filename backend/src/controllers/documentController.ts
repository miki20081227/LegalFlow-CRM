import { Request, Response } from 'express';
import { documentService } from '../services/documentService';

export class DocumentController {
  // GET /api/documents — все документы пользователя
  async getAll(req: Request, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) return res.status(401).json({ success: false, error: 'Неавторизован' });

      const docs = await documentService.getAllByUser(userId);

      const mapped = docs.map((d: any) => ({
        id: d.id,
        title: d.name,
        originalName: d.name,
        filename: d.storagePath.replace('/uploads/', ''),
        size: d.size,
        type: d.type,
        mimeType: d.mimeType,
        caseId: d.caseId,
        case: d.case,
        createdAt: d.createdAt,
      }));

      res.json({ success: true, data: mapped });
    } catch (error) {
      res.status(500).json({ success: false, error: error instanceof Error ? error.message : 'Ошибка' });
    }
  }

  // GET /api/documents/cases/:caseId/documents — документы дела
  async getDocuments(req: Request, res: Response) {
    try {
      const { caseId } = req.params;
      const documents = await documentService.getDocumentsByCase(caseId);
      res.json({ success: true, data: documents });
    } catch (error) {
      res.status(500).json({ success: false, error: error instanceof Error ? error.message : 'Ошибка сервера' });
    }
  }

  // POST /api/documents/upload — загрузка документа
  async upload(req: Request, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) return res.status(401).json({ success: false, error: 'Неавторизован' });

      if (!req.file) {
        return res.status(400).json({ success: false, error: 'Файл не загружен' });
      }

      const { title, caseId } = req.body;
      const file = req.file;

      const newDocument = await documentService.createDocument({
        name: title || file.originalname,
        type: 'other',
        storagePath: '/uploads/' + file.filename,
        size: file.size,
        mimeType: file.mimetype,
        caseId: caseId || null,
        uploaderId: userId,
      });

      res.status(201).json({ success: true, data: newDocument });
    } catch (error) {
      res.status(500).json({ success: false, error: error instanceof Error ? error.message : 'Ошибка загрузки' });
    }
  }

  // DELETE /api/documents/:id — удалить документ
  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;
      if (!userId) return res.status(401).json({ success: false, error: 'Неавторизован' });

      await documentService.deleteDocument(id, userId);
      res.json({ success: true, message: 'Документ удалён' });
    } catch (error) {
      res.status(500).json({ success: false, error: error instanceof Error ? error.message : 'Ошибка удаления' });
    }
  }
}

export const documentController = new DocumentController();
