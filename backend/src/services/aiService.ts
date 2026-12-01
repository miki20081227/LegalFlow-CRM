import OpenAI from 'openai';
import dotenv from 'dotenv';
import { webcrawlService } from './webcrawlService';

dotenv.config();

const API_KEY = process.env.ZVENO_API_KEY;
const BASE_URL = 'https://api.zveno.ai/v1';

if (!API_KEY) {
  console.warn('⚠️  ZVENO_API_KEY не найден в .env!');
}

const zveno = new OpenAI({
  apiKey: API_KEY || 'dummy-key',
  baseURL: BASE_URL,
});

const SYSTEM_PROMPT = `Ты — профессиональный юридический ассистент LegalFlow CRM для юристов России.

ПРАВИЛА:
1. Если передан КОНТЕКСТ (текст закона или документа) — отвечай СТРОГО на его основе. Ссылайся на статьи из контекста.
2. Если контекста нет — отвечай на основе своих знаний, ссылаясь на статьи законов РФ.
3. Всегда давай РАЗВЁРНУТЫЙ ответ (минимум 300 слов).
4. Структурируй ответ: заголовки ##, списки -, жирный **.
5. В конце добавь "Практический совет".
6. НЕ задавай уточняющих вопросов — сразу давай полный ответ.`;

export class AIService {
  async chat(message: string, context?: string, url?: string): Promise<string> {
    let finalContext = context || '';

    // Если передана ссылка — парсим её через webcrawl
    if (url) {
      try {
        const scrapedText = await webcrawlService.scrapeUrl(url);
        finalContext = `АКТУАЛЬНЫЙ ТЕКСТ ДОКУМЕНТА С САЙТА ${url}:\n\n${scrapedText}\n\n---\n\nОТВЕЧАЙ СТРОГО НА ОСНОВЕ ЭТОГО ТЕКСТА. Если в тексте нет ответа на вопрос, так и скажи.`;
      } catch (error: any) {
        return `❌ Ошибка парсинга сайта: ${error.message}`;
      }
    }

    const userMessage = finalContext 
      ? `${finalContext}\n\nВопрос юриста: ${message}`
      : message;

    const models = ['deepseek/deepseek-v4.1-flash', 'openai/gpt-4o-mini'];

    for (const currentModel of models) {
      try {
        console.log(`📤 [${currentModel}] Запрос:`, { message: message.slice(0, 60), hasContext: !!finalContext, hasUrl: !!url });

        const response = await zveno.chat.completions.create({
          model: currentModel,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: userMessage },
          ],
          temperature: 0.3,
          max_tokens: 4000,
        });

        const answer = response.choices?.[0]?.message?.content;
        if (answer && answer.trim().length > 50) {
          console.log(`✅ [${currentModel}] Успех! Длина: ${answer.length}`);
          return answer;
        }
      } catch (error) {
        console.error(`❌ [${currentModel}] Ошибка:`, error instanceof Error ? error.message : error);
      }
    }

    return '⚠️ AI временно недоступен. Все модели вернули пустой ответ.';
  }
}

export const aiService = new AIService();