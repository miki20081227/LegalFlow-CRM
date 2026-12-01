import { prisma } from '../prisma/client';
import fs from 'fs';
import path from 'path';

export class DocumentService {
  // Все документы пользователя (через его дела ИЛИ загруженные им)
  async getAllByUser(userId: string) {
    return await prisma.document.findMany({
      where: {
        OR: [
          { uploaderId: userId },
          { case: { assignedToId: userId } },
        ],
      },
      include: {
        case: { select: { id: true, title: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Документы конкретного дела
  async getDocumentsByCase(caseId: string) {
    return await prisma.document.findMany({
      where: { caseId },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Создать документ
  async createDocument(data: {
    name: string;
    type: string;
    storagePath: string;
    size: number;
    mimeType: string;
    caseId?: string | null;
    uploaderId: string;
    description?: string;
  }) {
    return await prisma.document.create({
      data: {
        name: data.name,
        type: data.type,
        storagePath: data.storagePath,
        size: data.size,
        mimeType: data.mimeType,
        caseId: data.caseId || null,
        uploaderId: data.uploaderId,
      },
    });
  }

  // Удалить документ (файл + запись)
  async deleteDocument(id: string, userId: string) {
    const doc = await prisma.document.findUnique({ where: { id } });
    if (!doc) throw new Error('Документ не найден');

    // Проверка прав: удалять может только загрузивший ИЛИ ответственный по делу
    const isUploader = doc.uploaderId === userId;
    const isCaseOwner = doc.caseId ? (await prisma.case.findUnique({ where: { id: doc.caseId } }))?.assignedToId === userId : false;

    if (!isUploader && !isCaseOwner) {
      throw new Error('Нет прав на удаление этого документа');
    }

    // Удаляем физический файл
    const filePath = path.join(process.cwd(), doc.storagePath);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    return await prisma.document.delete({ where: { id } });
  }
}

export const documentService = new DocumentService();