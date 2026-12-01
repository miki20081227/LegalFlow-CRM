'use client';

import { useEffect, useState } from 'react';
import GlobalSearch from '../../components/GlobalSearch';
import Link from 'next/link';
import { Scale, LayoutDashboard, Users, Briefcase, FileText, Settings, Bell, ChevronDown, HelpCircle, Shield, Book, MessageSquare, Clock, Search, Bot, FileDown, Calendar } from 'lucide-react';

export default function HelpPage() {
  const [user, setUser] = useState<any>(null);
  const [activeSection, setActiveSection] = useState('intro');

  useEffect(() => {
    const u = localStorage.getItem('user');
    if (u) setUser(JSON.parse(u));
  }, []);

  const initials = (n: string) => n?.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '??';

  const sections = [
    { id: 'intro', title: 'Введение', icon: Book },
    { id: 'dashboard', title: 'Дашборд', icon: LayoutDashboard },
    { id: 'cases', title: 'Дела', icon: Briefcase },
    { id: 'clients', title: 'Клиенты', icon: Users },
    { id: 'documents', title: 'Документы', icon: FileText },
    { id: 'ai', title: 'AI-ассистент', icon: Bot },
    { id: 'deadlines', title: 'Дедлайны', icon: Clock },
    { id: 'notifications', title: 'Уведомления', icon: Bell },
    { id: 'search', title: 'Поиск', icon: Search },
  ];

  const content: any = {
    intro: {
      title: 'Добро пожаловать в LegalFlow CRM',
      body: [
        'LegalFlow CRM — это современная система управления юридической практикой с искусственным интеллектом.',
        'Основные возможности:',
        '• Управление делами и клиентами',
        '• AI-ассистент для анализа дел и генерации документов',
        '• Умные дедлайны и уведомления',
        '• Глобальный поиск по всем данным',
        '• Загрузка и хранение документов',
        '',
        'Начните работу с создания дела или добавления клиента через боковое меню.',
      ],
    },
    dashboard: {
      title: 'Дашборд',
      body: [
        'Главная страница показывает общую статистику и быстрые действия.',
        '',
        'Что вы видите:',
        '• Статистику по делам, клиентам, документам',
        '• Быстрый доступ к последним делам',
        '• Уведомления о дедлайнах в колокольчике 🔔',
        '• Меню с тремя точками ⋯ для быстрого доступа к профилю и настройкам',
      ],
    },
    cases: {
      title: 'Управление делами',
      body: [
        'Раздел "Дела" — центр работы юриста.',
        '',
        'Как создать дело:',
        '1. Перейдите в раздел "Дела" в боковом меню',
        '2. Нажмите кнопку "Новое дело"',
        '3. Заполните название, выберите клиента и статус',
        '4. Нажмите "Создать"',
        '',
        'На странице дела вы можете:',
        '• 🤖 Запустить AI-анализ (риски, план действий, сроки)',
        '• 📄 Сгенерировать документ (иск, претензию, жалобу)',
        '• ⏰ Установить дедлайн с описанием действия',
        '• 📎 Загрузить документы по делу',
        '',
        'Статусы дел:',
        '• New — новое дело',
        '• Active — в работе',
        '• Closed — закрыто',
        '• Won — выиграно',
        '• Lost — проиграно',
      ],
    },
    clients: {
      title: 'Управление клиентами',
      body: [
        'Раздел "Клиенты" хранит информацию о ваших доверителях.',
        '',
        'Как добавить клиента:',
        '1. Перейдите в раздел "Клиенты"',
        '2. Нажмите "Новый клиент"',
        '3. Заполните ФИО, email, телефон, адрес',
        '4. Нажмите "Создать"',
        '',
        'На странице клиента вы увидите:',
        '• Контактную информацию',
        '• Список связанных дел',
        '• Историю взаимодействий',
      ],
    },
    documents: {
      title: 'Документы',
      body: [
        'Раздел "Документы" — централизованное хранилище файлов.',
        '',
        'Как загрузить документ:',
        '1. Перейдите в раздел "Документы"',
        '2. Нажмите "Загрузить"',
        '3. Укажите название, выберите дело (опционально)',
        '4. Перетащите файл или выберите с компьютера',
        '5. Нажмите "Загрузить"',
        '',
        'Поддерживаемые форматы:',
        '• PDF, DOC, DOCX',
        '• JPG, PNG',
        '• Любой другой формат',
        '',
        'Максимальный размер: 25 МБ',
      ],
    },
    ai: {
      title: 'AI-ассистент',
      body: [
        'AI-ассистент — ваш умный помощник в работе.',
        '',
        'Что умеет AI:',
        '',
        '1. 💬 Консультации по законодательству',
        '   • Отвечает на вопросы по ГК, ТК, АПК, ГПК, УК РФ',
        '   • Интеграция с Консультант+ для актуальных текстов законов',
        '   • Видит статистику системы (количество дел, клиентов)',
        '   • Даёт практические советы',
        '',
        '2. 🔍 Анализ конкретного дела',
        '   • Откройте дело → нажмите "AI-анализ"',
        '   • AI выдаст: риски, недостающие документы, план действий, сроки',
        '',
        '3. 📄 Генерация документов',
        '   • Откройте дело → нажмите "Сгенерировать документ"',
        '   • Выберите тип: иск, претензия, жалоба',
        '   • AI создаст черновик с учётом данных дела',
        '',
        'Работа с Уголовным кодексом (УК РФ):',
        '• AI имеет доступ к актуальному тексту УК через Консультант+',
        '• Может анализировать составы преступлений (ст. 158, 159, 161, 162, 228 и др.)',
        '• Помогает с квалификацией деяний',
        '• Консультирует по мерам наказания и смягчающим обстоятельствам',
        '• Работает с УПК РФ (процессуальные вопросы)',
        '',
        'Примеры вопросов AI:',
        '• "Сколько активных дел в системе?"',
        '• "Какие дела с истекающим сроком?"',
        '• "Расскажи про исковую давность"',
        '• "Квалификация по ст. 159 УК РФ (мошенничество)"',
        '• "Разница между кражей и грабежом"',
      ],
    },
    deadlines: {
      title: 'Умные дедлайны',
      body: [
        'Система автоматически отслеживает сроки и напоминает о них.',
        '',
        'Как установить дедлайн:',
        '1. Откройте дело',
        '2. Прокрутите до блока "Умный дедлайн"',
        '3. Выберите дату следующего процессуального действия',
        '4. Напишите описание (например: "Подача апелляции")',
        '5. Нажмите "Сохранить"',
        '',
        'Как работают уведомления:',
        '• За 7 дней — ⏰ "Дедлайн через 7 дн."',
        '• За 1 день — 🚨 "Дедлайн ЗАВТРА!"',
        '• В день дедлайна — 🚨 "Дедлайн СЕГОДНЯ!"',
        '• После просрочки — 🚨 "ПРОСРОЧЕНО на N дн.!"',
        '',
        'Все уведомления отображаются в колокольчике 🔔 на дашборде.',
      ],
    },
    notifications: {
      title: 'Уведомления',
      body: [
        'Колокольчик 🔔 в правом верхнем углу показывает все важные события.',
        '',
        'Типы уведомлений:',
        '• 🚨 Срочные дедлайны (≤1 день)',
        '• ⏰ Предстоящие дедлайны (2-7 дней)',
        '• ⚖️ Новые дела',
        '• 📄 Загруженные документы',
        '• 🤖 Системные сообщения',
        '',
        'Уведомления сортируются по приоритету:',
        '1. Срочные дедлайны (красные)',
        '2. Обычные дедлайны',
        '3. Новые события',
        '4. Системные сообщения',
      ],
    },
    search: {
      title: 'Глобальный поиск',
      body: [
        'Строка поиска в хедере позволяет быстро найти любую информацию.',
        '',
        'Как искать:',
        '1. Кликните на строку поиска в хедере',
        '2. Начните вводить (минимум 2 символа)',
        '3. Через 300мс появятся результаты',
        '',
        'Что ищет:',
        '• Дела (по названию и описанию)',
        '• Клиенты (по имени, email, телефону)',
        '• Документы (по названию)',
        '',
        'Результаты группируются по категориям:',
        '• ⚖️ Дела — с указанием клиента',
        '• 👥 Клиенты — с контактами',
        '• 📄 Документы — с привязкой к делу',
        '',
        'Кликните на результат, чтобы перейти к нему.',
      ],
    },
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark"><Scale size={17} strokeWidth={2.2} /></div><span>legal<span className="brand-light">flow</span></span></div>
        <div className="workspace-switcher"><div className="workspace-avatar"><Shield size={17} /></div><div className="workspace-copy"><span>Рабочее пространство</span><strong>Юридическая фирма</strong></div><ChevronDown className="workspace-chevron" size={14} /></div>
        <div className="nav-label">РАБОЧЕЕ</div>
        <nav className="side-nav">
          <Link href="/" className="nav-link"><LayoutDashboard size={16} strokeWidth={1.8} /><span>Дашборд</span></Link>
          <Link href="/clients" className="nav-link"><Users size={16} strokeWidth={1.8} /><span>Клиенты</span></Link>
          <Link href="/cases" className="nav-link"><Briefcase size={16} strokeWidth={1.8} /><span>Дела</span></Link>
          <Link href="/documents" className="nav-link"><FileText size={16} strokeWidth={1.8} /><span>Документы</span></Link>
          <Link href="/calendar" className="nav-link"><Calendar size={16} strokeWidth={1.8} /><span>Календарь</span></Link>
        </nav>
        <div className="nav-label tools-label">УПРАВЛЕНИЕ</div>
        <nav className="side-nav">
          <Link href="/settings" className="nav-link"><Settings size={16} strokeWidth={1.8} /><span>Настройки</span></Link>
          <Link href="/help" className="nav-link active"><HelpCircle size={16} strokeWidth={1.8} /><span>Помощь</span></Link>
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><div className="help-icon"><HelpCircle size={15} /></div><div><strong>Помощь</strong><span>Документация</span></div></div>
          <div className="profile-card"><div className="profile-avatar">{initials(user?.name)}<div className="online-dot"></div></div><div className="profile-copy"><strong>{user?.name || 'Пользователь'}</strong><span>{user?.email || ''}</span></div></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs"><span>Рабочее пространство</span><ChevronDown size={12} style={{ transform: 'rotate(-90deg)' }} /><strong>Помощь</strong></div>
          <GlobalSearch />
          <div className="topbar-actions">
            <button className="icon-button notification-button"><Bell size={17} /><span></span></button>
          </div>
        </header>

        <div className="dashboard-content" style={{ display: 'grid', gridTemplateColumns: '250px 1fr', gap: 24 }}>
          <div>
            <div style={{ padding: 20, borderRadius: 12, background: 'rgba(17,21,35,0.88)', border: '1px solid rgba(255,255,255,0.075)' }}>
              <h2 style={{ margin: '0 0 16px', fontSize: 14, color: '#f0f1f8' }}>Разделы</h2>
              <nav style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {sections.map((s) => {
                  const Icon = s.icon;
                  return (
                    <button
                      key={s.id}
                      onClick={() => setActiveSection(s.id)}
                      style={{
                        padding: '10px 12px',
                        borderRadius: 8,
                        border: 'none',
                        background: activeSection === s.id ? 'rgba(124,112,255,0.15)' : 'transparent',
                        color: activeSection === s.id ? '#aaa0ff' : '#a2a8ba',
                        cursor: 'pointer',
                        textAlign: 'left',
                        fontSize: 13,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        fontWeight: activeSection === s.id ? 600 : 400,
                      }}
                    >
                      <Icon size={16} />
                      {s.title}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          <div style={{ padding: 32, borderRadius: 12, background: 'rgba(17,21,35,0.88)', border: '1px solid rgba(255,255,255,0.075)' }}>
            <h1 style={{ margin: '0 0 24px', fontSize: 24, color: '#f0f1f8' }}>{content[activeSection].title}</h1>
            <div style={{ fontSize: 14, lineHeight: 1.8, color: '#e0e2ec' }}>
              {content[activeSection].body.map((line: string, i: number) => (
                <p key={i} style={{ margin: line ? '0 0 12px' : '0 0 20px' }}>{line}</p>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
