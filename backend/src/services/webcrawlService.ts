import { execSync } from 'child_process';

export class WebcrawlService {
  async scrapeUrl(url: string): Promise<string> {
    try {
      console.log('🕷️ Webcrawl: Парсим', url);
      // Запускаем CLI webcrawl и получаем markdown
      const command = `npx webcrawl scrape "${url}"`;
      const result = execSync(command, { 
        timeout: 45000, // 45 сек на парсинг
        encoding: 'utf-8',
        maxBuffer: 1024 * 1024 * 5 // 5MB буфер
      });
      
      console.log(`✅ Webcrawl: Получено ${result.length} символов`);
      return result;
    } catch (error: any) {
      console.error('❌ Webcrawl error:', error.message);
      throw new Error('Не удалось получить данные с сайта. Проверьте ссылку или попробуйте позже.');
    }
  }
}

export const webcrawlService = new WebcrawlService();