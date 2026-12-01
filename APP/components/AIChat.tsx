'use client';

import { useState, useEffect, useRef } from 'react';
import { X, Send, Bot, RotateCcw, Download, Copy, Check, Link2, Loader2 } from 'lucide-react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://${process.env.NEXT_PUBLIC_API_URL?.replace('http://', '').replace('https://', '') || 'localhost:3001'}'

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
}

interface AIChatProps {
  isOpen: boolean;
  onClose: () => void;
  context?: string;
  caseTitle?: string;
  caseId?: string;
}

const getGreeting = (caseTitle?: string) =>
  caseTitle
    ? `Я AI-ассистент LegalFlow CRM. Вижу дело «${caseTitle}». Задайте вопрос по стратегии, документам или законодательству РФ.`
    : 'Я AI-ассистент LegalFlow CRM. Помогу с делами, клиентами и законодательством РФ (ГК, ТК, АПК, ГПК). Задайте вопрос.';

const getStorageKey = (caseId?: string, caseTitle?: string) =>
  'legalflow_ai_chat_' + (caseId || caseTitle || 'general');

function renderMarkdown(text: string): string {
  if (!text) return '<em style="color:#858ba0">(пустой ответ)</em>';
  
  let html = text
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/^### (.+)$/gm, '<h3 style="margin:12px 0 6px;font-size:15px;color:#f0f1f8">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 style="margin:14px 0 8px;font-size:16px;color:#f0f1f8">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 style="margin:16px 0 10px;font-size:18px;color:#f0f1f8">$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code style="background:rgba(124,112,255,0.15);padding:2px 6px;border-radius:4px;font-size:13px">$1</code>')
    .replace(/^- (.+)$/gm, '<li style="margin-left:20px;margin-bottom:4px">$1</li>')
    .replace(/^\d+\. (.+)$/gm, '<li style="margin-left:20px;margin-bottom:4px;list-style:decimal">$1</li>')
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank" style="color:#81baff;text-decoration:underline">$1</a>')
    .replace(/^---$/gm, '<hr style="border:none;border-top:1px solid rgba(255,255,255,0.08);margin:12px 0">')
    .replace(/\n/g, '<br>');

  html = html.replace(/((?:<li[^>]*>.*?<\/li>\s*(?:<br>)?)+)/g, '<ul style="margin:8px 0;padding:0">$1</ul>');
  html = html.replace(/<\/li>\s*<br>/g, '</li>');

  return html;
}

export default function AIChat({ isOpen, onClose, context, caseTitle, caseId }: AIChatProps) {
  const storageKey = getStorageKey(caseId, caseTitle);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);

  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return [{ role: 'assistant', content: getGreeting(caseTitle), timestamp: new Date().toISOString() }];
  });

  const [input, setInput] = useState('');
  const [activeSkill, setActiveSkill] = useState('default');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(messages)); } catch {}
  }, [messages, storageKey]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!isOpen) return null;

  const clearChat = () => {
    if (messages.length <= 1) return;
    localStorage.removeItem(storageKey);
    setMessages([{ role: 'assistant', content: getGreeting(caseTitle), timestamp: new Date().toISOString() }]);
  };

  const copyLastAnswer = () => {
    const lastAssistant = [...messages].reverse().find(m => m.role === 'assistant');
    if (lastAssistant) {
      navigator.clipboard.writeText(lastAssistant.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const exportChat = () => {
    const text = messages.map(m => {
      const time = m.timestamp ? new Date(m.timestamp).toLocaleString('ru-RU') : '';
      const role = m.role === 'user' ? '👤 Вы' : '🤖 AI';
      return `[${time}] ${role}:\n${m.content}\n`;
    }).join('\n---\n\n');
    const header = `LegalFlow CRM — AI-ассистент\nДело: ${caseTitle || 'Общий чат'}\nДата: ${new Date().toLocaleString('ru-RU')}\n${'='.repeat(60)}\n\n`;
    const blob = new Blob([header + text], { type: 'text/plain;charset=utf-8' });
    const urlObj = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = urlObj;
    a.download = `ai-chat-${caseTitle || 'general'}-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(urlObj);
  };

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    const currentUrl = url.trim();
    
    setInput('');
    setMessages((m) => [...m, { 
      role: 'user', 
      content: currentUrl ? `${userMsg}\n\n🔗 Источник: ${currentUrl}` : userMsg, 
      timestamp: new Date().toISOString() 
    }]);
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(API + '/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          Authorization: 'Bearer ' + token,
        },
        body: JSON.stringify({
            message: userMsg,
            skill: activeSkill,
            skill: activeSkill,
          context: context || (caseTitle ? `Текущее дело: ${caseTitle}` : undefined),
          url: currentUrl || undefined,
        }),
      });
      const json = await res.json();
      
      let answer = '';
      if (json.data && typeof json.data === 'string') answer = json.data;
      else if (json.choices?.[0]?.message?.content) answer = json.choices[0].message.content;
      else answer = '⚠️ Не удалось распарсить ответ AI. Сырой ответ: ' + JSON.stringify(json).slice(0, 200);

      if (!answer || answer.trim() === '') {
        answer = '⚠️ AI вернул пустой ответ. Попробуйте переформулировать вопрос.';
      }

      setMessages((m) => [...m, { role: 'assistant', content: answer, timestamp: new Date().toISOString() }]);
      setUrl(''); // Очищаем URL после отправки
    } catch (err: any) {
      setMessages((m) => [...m, { role: 'assistant', content: '❌ ' + err.message, timestamp: new Date().toISOString() }]);
    } finally {
      setLoading(false);
    }
  };

  const quickQuestions = [
    'Документы для иска о взыскании',
    'Срок исковой давности по ГК РФ',
    'Как рассчитать пени по ст. 395',
  ];

  const formatTime = (ts?: string) => ts ? new Date(ts).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }) : '';

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(5,8,15,0.75)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: 640, height: '80vh', display: 'flex', flexDirection: 'column', borderRadius: 16, background: '#111523', border: '1px solid rgba(255,255,255,0.1)' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 24px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: 'linear-gradient(145deg,#7c70ff,#5945d5)', display: 'grid', placeItems: 'center' }}>
              <Bot size={20} style={{ color: 'white' }} />
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 600, color: '#f0f1f8' }}>AI-помощник</div>
              <div style={{ fontSize: 11, color: '#858ba0' }}>ZvenoAI · Webcrawl · ГК/ТК/АПК РФ</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button onClick={exportChat} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#858ba0', cursor: 'pointer', padding: '6px 10px', borderRadius: 8 }} title="Экспорт">
              <Download size={14} />
            </button>
            <button onClick={clearChat} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#858ba0', cursor: 'pointer', padding: '6px 10px', borderRadius: 8 }} title="Очистить">
              <RotateCcw size={14} />
            </button>
            <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#858ba0', cursor: 'pointer', padding: 6 }}>
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {messages.map((m, i) => (
            <div key={i} style={{ alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '85%', display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start', fontSize: 10, color: '#656e84' }}>
                <span>{m.role === 'user' ? 'Вы' : 'AI'}</span>
                <span>{formatTime(m.timestamp)}</span>
                {m.role === 'assistant' && i === messages.length - 1 && (
                  <button onClick={copyLastAnswer} style={{ background: 'none', border: 'none', color: '#656e84', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', gap: 3, fontSize: 10 }}>
                    {copied ? <><Check size={10} /> Скопировано</> : <><Copy size={10} /> Копировать</>}
                  </button>
                )}
              </div>
              <div
                style={{
                  padding: '12px 16px', borderRadius: 12, fontSize: 14, lineHeight: 1.6,
                  color: m.role === 'user' ? 'white' : '#e0e2ec',
                  background: m.role === 'user' ? 'linear-gradient(to right,#7c70ff,#5945d5)' : 'rgba(255,255,255,0.05)',
                  border: m.role === 'user' ? 'none' : '1px solid rgba(255,255,255,0.08)',
                  wordBreak: 'break-word',
                }}
                dangerouslySetInnerHTML={m.role === 'assistant' ? { __html: renderMarkdown(m.content) } : undefined}
              >
                {m.role === 'user' ? m.content : undefined}
              </div>
            </div>
          ))}
          {loading && (
            <div style={{ alignSelf: 'flex-start', padding: '12px 16px', borderRadius: 12, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', fontSize: 13, color: '#858ba0', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Loader2 size={14} className="animate-spin" />
              {messages[messages.length - 1]?.content.includes('🔗') ? '🕷️ Парсим сайт через Webcrawl...' : '⏳ AI думает...'}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick questions */}
        {messages.length <= 1 && (
          <div style={{ display: 'flex', gap: 8, padding: '0 20px 12px', flexWrap: 'wrap' }}>
            {quickQuestions.map((q) => (
              <button key={q} onClick={() => { setInput(q); setTimeout(send, 50); }} style={{ padding: '6px 12px', borderRadius: 20, border: '1px solid rgba(124,112,255,0.3)', background: 'rgba(124,112,255,0.08)', color: '#aaa0ff', fontSize: 12, cursor: 'pointer' }}>
                {q}
              </button>
            ))}
          </div>
        )}

        {/* URL Input (Toggle) */}
        {showUrlInput && (
          <div style={{ padding: '0 20px 12px', display: 'flex', gap: 8 }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <Link2 size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#858ba0' }} />
              <input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Вставьте ссылку на consultant.ru или garant.ru..."
                style={{ width: '100%', padding: '10px 12px 10px 34px', borderRadius: 8, border: '1px solid rgba(124,112,255,0.3)', background: 'rgba(124,112,255,0.05)', color: '#e8eaf2', fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
              />
            </div>
            <button onClick={() => setShowUrlInput(false)} style={{ padding: '0 12px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: '#858ba0', cursor: 'pointer' }}>
              <X size={14} />
            </button>
          </div>
        )}

        {/* Main Input */}
                {/* Режимы AI */}
        <div style={{ display: 'flex', gap: 6, padding: '10px 20px 0', flexWrap: 'wrap' }}>
          {[
            { id: 'default', label: '💬 Обычный' },
            { id: 'client-consult', label: '🤝 Для клиента' },
            { id: 'prompt-engineer', label: '🧠 Промпт-инженер' },
          ].map(s => (
            <button
              key={s.id}
              onClick={() => setActiveSkill(s.id)}
              style={{
                padding: '6px 12px', borderRadius: 20,
                border: '1px solid ' + (activeSkill === s.id ? '#7c70ff' : 'rgba(255,255,255,0.1)'),
                background: activeSkill === s.id ? 'rgba(124,112,255,0.15)' : 'transparent',
                color: activeSkill === s.id ? '#aaa0ff' : '#858ba0',
                cursor: 'pointer', fontSize: 12, fontWeight: activeSkill === s.id ? 600 : 400,
              }}
            >
              {s.label}
            </button>
          ))}
        </div>
<div style={{ display: 'flex', gap: 10, padding: 16, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <button 
            onClick={() => setShowUrlInput(!showUrlInput)} 
            style={{ 
              padding: '0 12px', borderRadius: 10, border: 'none', 
              background: url ? 'rgba(124,112,255,0.2)' : 'rgba(255,255,255,0.05)', 
              color: url ? '#aaa0ff' : '#858ba0', 
              cursor: 'pointer', display: 'flex', alignItems: 'center' 
            }}
            title="Прикрепить ссылку на закон"
          >
            <Link2 size={18} />
          </button>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder={url ? "Задайте вопрос по документу..." : "Задайте вопрос по законодательству РФ..."}
            style={{ flex: 1, padding: '12px 16px', borderRadius: 10, border: url ? '1px solid rgba(124,112,255,0.3)' : '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: '#e8eaf2', fontSize: 14, outline: 'none' }}
          />
          <button onClick={send} disabled={loading || !input.trim()} style={{ padding: '12px 18px', borderRadius: 10, border: 'none', background: 'linear-gradient(to right,#7c70ff,#5945d5)', color: 'white', fontWeight: 600, cursor: 'pointer', opacity: loading || !input.trim() ? 0.5 : 1 }}>
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          </button>
        </div>
      </div>
    </div>
  );
}