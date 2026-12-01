import { Request, Response } from 'express';
import { clientService } from '../services/clientService';

export class ClientController {
  // GET /api/clients
  async getAll(req: Request, res: Response) {
    try {
      const clients = await clientService.getAllClients();
      res.json({ success: true, data: clients });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Ошибка сервера' 
      });
    }
  }

  // GET /api/clients/:id
  async getById(req: Request, res: Response) {
    try {
      const client = await clientService.getClientById(req.params.id);
      if (!client) {
        return res.status(404).json({ success: false, error: 'Клиент не найден' });
      }
      res.json({ success: true, data: client });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Ошибка сервера' 
      });
    }
  }

  // POST /api/clients
  async create(req: Request, res: Response) {
    try {
      const { name, type, phone, email, address } = req.body;
      
      // Валидация
      if (!name || !type) {
        return res.status(400).json({ 
          success: false, 
          error: 'Поля name и type обязательны' 
        });
      }

      // Берем userId ИЗ ТОКЕНА, который добавил middleware protect!
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ success: false, error: 'Неавторизован' });
      }

      const client = await clientService.createClient({
        name,
        type,
        phone,
        email,
        address,
        userId, // <-- Теперь здесь реальный ID юриста!
      });

      res.status(201).json({ success: true, data: client });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Ошибка сервера' 
      });
    }
  }
  // PUT /api/clients/:id
  async update(req: Request, res: Response) {
    try {
      const client = await clientService.updateClient(req.params.id, req.body);
      res.json({ success: true, data: client });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Ошибка сервера' 
      });
    }
  }

  // DELETE /api/clients/:id
  async delete(req: Request, res: Response) {
    try {
      await clientService.deleteClient(req.params.id);
      res.json({ success: true, message: 'Клиент удалён' });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Ошибка сервера' 
      });
    }
  }
}

export const clientController = new ClientController();