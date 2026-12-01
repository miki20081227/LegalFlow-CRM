import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Расширяем интерфейс Request, чтобы TypeScript знал о req.user
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        role: string;
      };
    }
  }
}

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';

export const protect = (req: Request, res: Response, next: NextFunction) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Получаем токен из заголовка "Bearer <token>"
      token = req.headers.authorization.split(' ')[1];

      // Проверяем токен
      const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; role: string };

      // Добавляем пользователя в запрос
      req.user = decoded;

      next();
    } catch (error) {
      res.status(401).json({ success: false, error: 'Неавторизован, токен недействителен' });
    }
  }

  if (!token) {
    res.status(401).json({ success: false, error: 'Неавторизован, нет токена' });
  }
};