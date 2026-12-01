import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

// Настраиваем хранилище
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    // Генерируем уникальное имя файла: uuid + оригинальное расширение
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

// Фильтр файлов: разрешаем только документы и изображения (+ text/plain для теста)
const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
    'image/jpeg',
    'image/png',
    'text/plain', // Разрешаем для текущего теста
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Недопустимый тип файла. Разрешены только PDF, DOC, DOCX, JPG, PNG, TXT'));
  }
};

// Создаём экземпляр multer с лимитом 10 МБ
export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
});