'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Scale, LayoutDashboard, Users, Briefcase, FileText, Settings, Bell, ChevronDown, ChevronLeft, ChevronRight, HelpCircle, Shield, Clock, AlertTriangle, Calendar } from 'lucide-react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://${process.env.NEXT_PUBLIC_API_URL?.replace('http://', '').replace('https://', '') || 'localhost:3001'}'

export default function CalendarPage() {
  const [user, setUser] = useState<any>(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [deadlinesByDay, setDeadlinesByDay] = useState<Record<number, any[]>>({});
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [selectedDeadlines, setSelectedDeadlines] = useState<any[]>([]);

  useEffect(() => {
    const u = localStorage.getItem('user');
    if (u) setUser(JSON.parse(u));
  }, []);

  useEffect(() => {
    loadDeadlines();
  }, [currentDate]);

  const loadDeadlines = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth() + 1;
      const res = await fetch(API + '/api/calendar/deadlines?year=' + year + '&month=' + month, {
        headers: { Authorization: 'Bearer ' + token },
      });
      const json = await res.json();
      setDeadlinesByDay(json.data?.deadlinesByDay || {});
    } catch (e) {
      console.error('Ошибка загрузки календаря:', e);
    }
  };

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfWeek = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  const adjustedFirstDay = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1; // Понедельник = 0

  const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  const weekDays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

  const handleDayClick = (day: number) => {
    setSelectedDay(day);
    setSelectedDeadlines(deadlinesByDay[day] || []);
  };

  const getDeadlineColor = (deadline: any) => {
    const now = new Date();
    const deadlineDate = new Date(deadline.deadline);
    const daysLeft = Math.ceil((deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (daysLeft < 0) return '#ef4444'; // Просрочено - красный
    if (daysLeft <= 1) return '#f59e0b'; // Срочно - оранжевый
    return '#7c70ff'; // Обычный - фиолетовый
  };

  const initials = (n: string) => n?.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '??';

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
          <Link href="/calendar" className="nav-link active"><Calendar size={16} strokeWidth={1.8} /><span>Календарь</span></Link>
        </nav>
        <div className="nav-label tools-label">УПРАВЛЕНИЕ</div>
        <nav className="side-nav">
          <Link href="/settings" className="nav-link"><Settings size={16} strokeWidth={1.8} /><span>Настройки</span></Link>
          <Link href="/help" className="nav-link"><HelpCircle size={16} strokeWidth={1.8} /><span>Помощь</span></Link>
        </nav>
        <div className="sidebar-bottom">
          <Link href="/help" className="help-card" style={{ textDecoration: 'none', cursor: 'pointer' }}><div className="help-icon"><HelpCircle size={15} /></div><div><strong>Помощь</strong><span>Документация</span></div></Link>
          <div className="profile-card"><div className="profile-avatar">{initials(user?.name)}<div className="online-dot"></div></div><div className="profile-copy"><strong>{user?.name || 'Пользователь'}</strong><span>{user?.email || ''}</span></div></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs"><span>Рабочее пространство</span><ChevronDown size={12} style={{ transform: 'rotate(-90deg)' }} /><strong>Календарь дедлайнов</strong></div>
          <div className="topbar-actions">
            <button className="icon-button notification-button"><Bell size={17} /><span></span></button>
          </div>
        </header>

        <div className="dashboard-content" style={{ maxWidth: 1200 }}>
          <div style={{ padding: 24, borderRadius: 12, background: 'rgba(17,21,35,0.88)', border: '1px solid rgba(255,255,255,0.075)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
              <h1 style={{ margin: 0, fontSize: 24, color: '#f0f1f8' }}>{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</h1>
              <div style={{ display: 'flex', gap: 12 }}>
                <button onClick={prevMonth} style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: '#c7cad8', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <ChevronLeft size={16} /> Предыдущий
                </button>
                <button onClick={nextMonth} style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: '#c7cad8', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
                  Следующий <ChevronRight size={16} />
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 1, background: 'rgba(255,255,255,0.05)', borderRadius: 8, overflow: 'hidden' }}>
              {weekDays.map((day) => (
                <div key={day} style={{ padding: '12px', textAlign: 'center', fontSize: 12, color: '#81889c', textTransform: 'uppercase', background: 'rgba(17,21,35,0.88)' }}>
                  {day}
                </div>
              ))}
              {Array.from({ length: adjustedFirstDay }).map((_, i) => (
                <div key={`empty-${i}`} style={{ padding: '20px', background: 'rgba(17,21,35,0.88)', minHeight: 100 }} />
              ))}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const deadlines = deadlinesByDay[day] || [];
                const isToday = new Date().getDate() === day && new Date().getMonth() === currentDate.getMonth() && new Date().getFullYear() === currentDate.getFullYear();
                return (
                  <div
                    key={day}
                    onClick={() => deadlines.length > 0 && handleDayClick(day)}
                    style={{
                      padding: '12px',
                      background: 'rgba(17,21,35,0.88)',
                      minHeight: 100,
                      cursor: deadlines.length > 0 ? 'pointer' : 'default',
                      border: isToday ? '2px solid #7c70ff' : '1px solid transparent',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={(e) => { if (deadlines.length > 0) (e.currentTarget as HTMLDivElement).style.background = 'rgba(124,112,255,0.1)'; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.background = 'rgba(17,21,35,0.88)'; }}
                  >
                    <div style={{ fontSize: 14, color: isToday ? '#7c70ff' : '#e0e2ec', fontWeight: isToday ? 600 : 400, marginBottom: 8 }}>{day}</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {deadlines.slice(0, 3).map((d, idx) => (
                        <div key={idx} style={{ fontSize: 10, padding: '3px 6px', borderRadius: 4, background: getDeadlineColor(d) + '20', color: getDeadlineColor(d), overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {d.title}
                        </div>
                      ))}
                      {deadlines.length > 3 && (
                        <div style={{ fontSize: 10, color: '#858ba0', textAlign: 'center' }}>+{deadlines.length - 3}</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: 24, display: 'flex', gap: 20, fontSize: 12, color: '#858ba0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><div style={{ width: 12, height: 12, borderRadius: 3, background: '#ef4444' }} /> Просрочено</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><div style={{ width: 12, height: 12, borderRadius: 3, background: '#f59e0b' }} /> Срочно (≤1 день)</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><div style={{ width: 12, height: 12, borderRadius: 3, background: '#7c70ff' }} /> Обычный</div>
            </div>
          </div>

          {selectedDay !== null && (
            <div style={{ marginTop: 24, padding: 24, borderRadius: 12, background: 'rgba(17,21,35,0.88)', border: '1px solid rgba(255,255,255,0.075)' }}>
              <h2 style={{ margin: '0 0 16px', fontSize: 18, color: '#f0f1f8' }}>
                Дедлайны на {selectedDay} {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </h2>
              {selectedDeadlines.length === 0 ? (
                <div style={{ color: '#858ba0', fontSize: 13 }}>Нет дедлайнов на этот день</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {selectedDeadlines.map((d, idx) => (
                    <Link key={idx} href={'/cases/' + d.id} style={{ padding: 16, borderRadius: 8, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', textDecoration: 'none', color: '#e0e2ec', display: 'block' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                        <div style={{ width: 4, height: 40, borderRadius: 2, background: getDeadlineColor(d) }} />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>{d.title}</div>
                          <div style={{ fontSize: 13, color: '#858ba0' }}>{d.client?.name}</div>
                        </div>
                        <div style={{ fontSize: 12, color: '#81889c', textTransform: 'capitalize' }}>{d.status}</div>
                      </div>
                      {d.deadlineNote && (
                        <div style={{ fontSize: 13, color: '#a2a8ba', marginTop: 8, paddingLeft: 16 }}>
                          📝 {d.deadlineNote}
                        </div>
                      )}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
