'use client'

import {
  ArrowDownToLine,
  ArrowUpRight,
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Clock3,
  FileText,
  FolderOpen,
  Gavel,
  LayoutDashboard,
  MoreHorizontal,
  Plus,
  Search,
  Settings2,
  ShieldCheck,
  UploadCloud,
  UsersRound,
} from 'lucide-react'

const cases = [
  { initials: 'АС', name: 'Арбитражный спор № А40-12874/24', client: 'ООО «Альфа-Строй»', tone: 'blue', status: 'Новое', date: '24 окт. 2024', urgent: false },
  { initials: 'МВ', name: 'Взыскание задолженности', client: 'Мария Воронцова', tone: 'amber', status: 'В работе', date: '25 окт. 2024', urgent: true },
  { initials: 'ТК', name: 'Трудовой спор о восстановлении', client: 'ООО «ТехноКрафт»', tone: 'red', status: 'Суд', date: '28 окт. 2024', urgent: false },
  { initials: 'ДП', name: 'Договор поставки оборудования', client: 'Дмитрий Петров', tone: 'green', status: 'Завершено', date: '18 окт. 2024', urgent: false },
]

const navigation = [
  { label: 'Дашборд', icon: LayoutDashboard, active: true },
  { label: 'Клиенты', icon: UsersRound },
  { label: 'Дела', icon: BriefcaseBusiness, count: '12' },
  { label: 'Документы', icon: FileText },
]

function Sidebar() {
  return (
    <aside className="sidebar">
      <a className="brand" href="#главная" aria-label="LegalFlow — главная">
        <span className="brand-mark"><ScaleMark /></span>
        <span>legal<span className="brand-light">flow</span></span>
      </a>

      <div className="workspace-switcher">
        <div className="workspace-avatar"><ShieldCheck aria-hidden="true" /></div>
        <div className="workspace-copy"><span>Рабочее пространство</span><strong>Юридическая фирма</strong></div>
        <ChevronDown className="workspace-chevron" aria-hidden="true" />
      </div>

      <div className="nav-label">РАБОЧЕЕ</div>
      <nav className="side-nav" aria-label="Основная навигация">
        {navigation.map(({ label, icon: Icon, active, count }) => (
          <a key={label} href={`#${label.toLowerCase()}`} className={`nav-link${active ? ' active' : ''}`} aria-current={active ? 'page' : undefined}>
            <Icon aria-hidden="true" /><span>{label}</span>{count && <span className="nav-count">{count}</span>}
          </a>
        ))}
      </nav>

      <div className="nav-label tools-label">УПРАВЛЕНИЕ</div>
      <nav className="side-nav" aria-label="Управление">
        <a href="#настройки" className="nav-link"><Settings2 aria-hidden="true" /><span>Настройки</span></a>
      </nav>

      <div className="sidebar-bottom">
        <div className="help-card">
          <div className="help-icon"><CircleHelp aria-hidden="true" /></div>
          <div><strong>Нужна помощь?</strong><span>Мы всегда на связи</span></div>
          <ChevronRight aria-hidden="true" className="help-arrow" />
        </div>
        <div className="profile-card">
          <div className="profile-avatar">АИ<span className="online-dot" /></div>
          <div className="profile-copy"><strong>Адвокат Иванов</strong><span>Партнёр</span></div>
          <MoreHorizontal className="profile-more" aria-label="Дополнительные действия" />
        </div>
      </div>
    </aside>
  )
}

function ScaleMark() {
  return <Gavel aria-hidden="true" />
}

function Header() {
  return (
    <header className="topbar">
      <div className="breadcrumbs"><span>Рабочее пространство</span><ChevronRight aria-hidden="true" /><strong>Дашборд</strong></div>
      <div className="topbar-actions">
        <label className="search-box">
          <Search aria-hidden="true" />
          <input aria-label="Поиск по делам или клиентам" placeholder="Поиск по делам или клиентам..." />
          <kbd>⌘ K</kbd>
        </label>
        <button className="icon-button notification-button" aria-label="Уведомления"><Bell aria-hidden="true" /><span /></button>
        <button className="top-profile" aria-label="Профиль Адвокат Иванов"><span className="profile-avatar small">АИ</span><span className="top-profile-name">Адвокат Иванов</span><ChevronDown aria-hidden="true" /></button>
      </div>
    </header>
  )
}

function StatCard({ title, value, caption, icon: Icon, kind }: { title: string; value: string; caption: string; icon: typeof BriefcaseBusiness; kind: string }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${kind}`}><Icon aria-hidden="true" /></div>
      <div className="stat-topline"><span>{title}</span><button className="stat-more" aria-label={`Подробнее: ${title}`}><MoreHorizontal aria-hidden="true" /></button></div>
      <div className="stat-bottom"><strong>{value}</strong><span className="stat-caption">{caption}</span></div>
      <div className={`stat-glow ${kind}`} />
    </article>
  )
}

function CaseTable() {
  return (
    <section className="panel cases-panel" aria-labelledby="cases-heading">
      <div className="panel-heading">
        <div><div className="eyebrow">ОБЗОР</div><h2 id="cases-heading">Последние дела</h2><p>Отслеживайте движение дел и ближайшие события</p></div>
        <a className="text-action" href="#все-дела">Все дела <ArrowUpRight aria-hidden="true" /></a>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th scope="col">Название дела</th><th scope="col">Клиент</th><th scope="col">Статус</th><th scope="col">Дедлайн</th><th scope="col"><span className="sr-only">Действия</span></th></tr></thead>
          <tbody>
            {cases.map((item) => (
              <tr key={item.name}>
                <td><div className="case-name"><span className={`case-avatar ${item.tone}`}>{item.initials}</span><span className="case-title">{item.name}<small>Обновлено недавно</small></span></div></td>
                <td className="client-name">{item.client}</td>
                <td><span className={`status-badge ${item.tone}`}><span className="status-dot" />{item.status}</span></td>
                <td><span className={`deadline${item.urgent ? ' urgent' : ''}`}>{item.urgent && <Clock3 aria-hidden="true" />}{item.date}</span></td>
                <td><button className="row-action" aria-label={`Действия для дела: ${item.name}`}><MoreHorizontal aria-hidden="true" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="table-footer"><span>Показано <strong>4</strong> из <strong>12</strong> дел</span><a href="#все-дела">Открыть список <ChevronRight aria-hidden="true" /></a></div>
    </section>
  )
}

function QuickActions() {
  return (
    <section className="panel quick-panel" aria-labelledby="quick-heading">
      <div className="panel-heading quick-heading"><div><div className="eyebrow">БЫСТРЫЙ ДОСТУП</div><h2 id="quick-heading">Быстрые действия</h2></div><span className="sparkle">✦</span></div>
      <button className="create-case"><span className="plus-icon"><Plus aria-hidden="true" /></span><span><strong>Создать новое дело</strong><small>Начните вести новое дело</small></span><ChevronRight aria-hidden="true" className="action-arrow" /></button>
      <button className="upload-area"><span className="upload-icon"><UploadCloud aria-hidden="true" /></span><strong>Загрузить документ</strong><span className="upload-hint">Перетащите файл сюда или <u>выберите</u></span><span className="file-types">PDF, DOCX или JPG · до 25 МБ</span></button>
      <div className="quick-note"><div className="note-check"><Check aria-hidden="true" /></div><span><strong>Всё под контролем</strong><small>Ваши данные надёжно защищены</small></span></div>
    </section>
  )
}

export function LegalFlowDashboard() {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-area">
        <Header />
        <div className="dashboard-content">
          <div className="welcome-row"><div><div className="date-label">ЧЕТВЕРГ, 24 ОКТЯБРЯ 2024</div><h1>Добрый день, Иван <span>✦</span></h1><p>Вот что происходит в вашей практике сегодня.</p></div><button className="date-button"><CalendarDays aria-hidden="true" />24 окт. 2024<ChevronDown aria-hidden="true" /></button></div>
          <section className="stats-grid" aria-label="Ключевые показатели">
            <StatCard title="Активные дела" value="12" caption="2 новых за неделю" icon={BriefcaseBusiness} kind="indigo" />
            <StatCard title="Ближайшие дедлайны" value="3" caption="На этой неделе" icon={CalendarDays} kind="violet" />
            <StatCard title="Всего клиентов" value="48" caption="5 новых в этом месяце" icon={UsersRound} kind="teal" />
          </section>
          <div className="content-grid"><CaseTable /><QuickActions /></div>
          <footer className="dashboard-footer"><span>© 2024 LegalFlow</span><span><FolderOpen aria-hidden="true" /> Ваше рабочее пространство в порядке</span><a href="#обновления"><ArrowDownToLine aria-hidden="true" /> Обновления</a></footer>
        </div>
      </main>
    </div>
  )
}
