import { Request, Response } from 'express';
import { authService } from '../services/authService';

export class AuthController {
  // POST /api/auth/register
  async register(req: Request, res: Response) {
    try {
      const { email, password, name, role } = req.body;

      if (!email || !password || !name) {
        return res.status(400).json({ success: false, error: 'Email, пароль и имя обязательны' });
      }

      const result = await authService.register(email, password, name, role);
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      res.status(400).json({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Ошибка регистрации' 
      });
    }
  }

  // POST /api/auth/login
  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ success: false, error: 'Email и пароль обязательны' });
      }

      const result = await authService.login(email, password);
      res.json({ success: true, data: result });
    } catch (error) {
      res.status(401).json({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Ошибка входа' 
      });
    }
  }
}

export const authController = new AuthController();