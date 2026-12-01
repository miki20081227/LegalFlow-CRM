'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Scale, LayoutDashboard, Users, Briefcase, FileText, Settings, Search, Bell, ChevronDown, MoreHorizontal, Plus, Upload, Check, Calendar, HelpCircle, Shield, X, Bot } from 'lucide-react';
import GlobalSearch from '../components/GlobalSearch';
import DashboardCharts from '../components/DashboardCharts';

import AIChat from '@/components/AIChat';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://${process.env.NEXT_PUBLIC_API_URL?.replace('http://', '').replace('https://', '') || 'localhost:3001'}'

export default function DashboardPage() {
  const [cases, setCases] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [noToken, setNoToken] = useState(false);
  const [showClientModal, setShowClientModal] = useState(false);
  const [showCaseModal, setShowCaseModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [clientForm, setClientForm] = useState({ name: '', type: 'individual', phone: '', email: '', address: '' });
  const [caseForm, setCaseForm] = useState({ title: '', description: '', status: 'New', deadline: '', clientId: '' });
  const [showDropdown, setShowDropdown] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showAIChat, setShowAIChat] = useState(false);
  const [dashboardStats, setDashboardStats] = useState<any>(null);
  const [activeSkill, setActiveSkill] = useState('default');
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://${process.env.NEXT_PUBLIC_API_URL?.replace('http://', '').replace('https://', '') || 'localhost:3001'}'}/api/notifications', { headers: { Authorization: 'Bearer ' + token } })
        .then(r => r.json())
        .then(data => setNotifications(data.data || []))
        .catch(e => console.error('Ошибка уведомлений:', e));
    }
  
    // Загрузка аналитики для графиков
    (async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://${process.env.NEXT_PUBLIC_API_URL?.replace('http://', '').replace('https://', '') || 'localhost:3001'}'}/api/analytics/dashboard', { headers: { Authorization: 'Bearer ' + token } });
        const json = await res.json();
        if (json.success) setDashboardStats(json.data);
      } catch (e) { console.error('Ошибка загрузки аналитики:', e); }
    })();
}, []);

  const formatTime = (t: string) => {
    const date = new Date(t);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    if (diff < 60000) return 'только что';
    if (diff < 3600000) return Math.floor(diff / 60000) + ' мин. назад';
    if (diff < 86400000) return Math.floor(diff / 3600000) + ' ч. назад';
    return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
  };


  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { setNoToken(true); setLoading(false); return; }
    const u = localStorage.getItem('user');
    if (u) setUser(JSON.parse(u));
    load(token);
  }, []);

  const load = async (token: string) => {
    try {
      const h = { Authorization: 'Bearer ' + token };
      const [c, cl] = await Promise.all([
        fetch(API + '/api/cases', { headers: h }).then(r => r.json()),
        fetch(API + '/api/clients', { headers: h }).then(r => r.json()),
      ]);
      setCases(c.data || []);
      setClients(cl.data || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const createClient = async (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    const token = localStorage.getItem('token');
    if (!clientForm.name) { setError('Укажите имя клиента'); return; }
    setSaving(true);
    try {
      const res = await fetch(API + '/api/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8', Authorization: 'Bearer ' + token },
        body: JSON.stringify(clientForm),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Ошибка');
      setShowClientModal(false);
      setClientForm({ name: '', type: 'individual', phone: '', email: '', address: '' });
      await load(token!);
    } catch (err: any) { setError(err.message); }
    finally { setSaving(false); }
  };

  const createCase = async (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    const token = localStorage.getItem('token');
    if (!caseForm.title || !caseForm.clientId) { setError('Заполните название и выберите клиента'); return; }
    setSaving(true);
    try {
      const res = await fetch(API + '/api/cases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8', Authorization: 'Bearer ' + token },
        body: JSON.stringify({
          title: caseForm.title,
          description: caseForm.description || undefined,
          status: caseForm.status,
          deadline: caseForm.deadline ? new Date(caseForm.deadline).toISOString() : undefined,
          clientId: caseForm.clientId,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Ошибка');
      setShowCaseModal(false);
      setCaseForm({ title: '', description: '', status: 'New', deadline: '', clientId: '' });
      await load(token!);
    } catch (err: any) { setError(err.message); }
    finally { setSaving(false); }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC';
    window.location.href = '/login';
  };

  const initials = (name: string) => name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const statusColor = (s: string) => ({ New: 'blue', InProgress: 'amber', Court: 'red', Closed: 'green' } as Record<string, string>)[s] || 'blue';
  const statusLabel = (s: string) => ({ New: 'Новое', InProgress: 'В работе', Court: 'Суд', Closed: 'Завершено' } as Record<string, string>)[s] || s;
  const formatDate = (d: string) => new Date(d).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });

  const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7);
  const weekAhead = new Date(); weekAhead.setDate(weekAhead.getDate() + 7);
  const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0);

  const activeCases = cases.filter((c) => c.status !== 'Closed').length;
  const newCasesWeek = cases.filter((c) => new Date(c.createdAt) >= weekAgo).length;
  const upcomingDeadlines = cases.filter((c) => { if (!c.deadline) return false; const d = new Date(c.deadline); return d >= new Date() && d <= weekAhead; }).length;
  const newClientsMonth = clients.filter((c) => new Date((c as any).createdAt || Date.now()) >= monthStart).length;

  const inputStyle: React.CSSProperties = { width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: '#e8eaf2', fontSize: 14, outline: 'none', boxSizing: 'border-box' };
  const labelStyle: React.CSSProperties = { display: 'block', fontSize: 12, color: '#c7cad8', marginBottom: 6, marginTop: 12 };
  const btnPrimary: React.CSSProperties = { padding: '10px 18px', borderRadius: 8, border: 'none', background: 'linear-gradient(to right,#7c70ff,#5945d5)', color: 'white', fontWeight: 600, cursor: 'pointer', fontSize: 14, display: 'inline-flex', alignItems: 'center', gap: 6 };
  const btnSecondary: React.CSSProperties = { padding: '10px 18px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.12)', background: 'transparent', color: '#c7cad8', cursor: 'pointer', fontSize: 14, display: 'inline-flex', alignItems: 'center', gap: 6 };

  if (noToken) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#090d18', color: '#f0f1f8' }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ marginBottom: 20, fontSize: 18 }}>Нет токена авторизации</p>
          <Link href="/login" style={{ padding: '14px 32px', borderRadius: 10, background: '#7c70ff', color: 'white', textDecoration: 'none', display: 'inline-block' }}>Войти в систему</Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#090d18', color: '#f0f1f8' }}>Загрузка...</div>;
  }

  return (
    <div className="app-shell">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><Scale size={17} strokeWidth={2.2} /></div>
          <span>legal<span className="brand-light">flow</span></span>
        </div>
        <div className="workspace-switcher">
          <div className="workspace-avatar"><Shield size={17} /></div>
          <div className="workspace-copy"><span>Рабочее пространство</span><strong>Юридическая фирма</strong></div>
          <ChevronDown className="workspace-chevron" size={14} />
        </div>
        <div className="nav-label">РАБОЧЕЕ</div>
        <nav className="side-nav">
          <Link href="/" className="nav-link active"><LayoutDashboard size={16} strokeWidth={1.8} /><span>Дашборд</span></Link>
          <Link href="/clients" className="nav-link"><Users size={16} strokeWidth={1.8} /><span>Клиенты</span></Link>
          <Link href="/cases" className="nav-link"><Briefcase size={16} strokeWidth={1.8} /><span>Дела</span><span className="nav-count">{cases.length}</span></Link>
          <Link href="/documents" className="nav-link"><FileText size={16} strokeWidth={1.8} /><span>Документы</span></Link>
          <Link href="/calendar" className="nav-link"><Calendar size={16} strokeWidth={1.8} /><span>Календарь</span></Link>
          <a href="#" className="nav-link" onClick={(e) => { e.preventDefault(); setShowAIChat(true); }}><Bot size={16} strokeWidth={1.8} /><span>AI-помощник</span></a>
        </nav>
        <div className="nav-label tools-label">УПРАВЛЕНИЕ</div>
        <nav className="side-nav">
          <Link href="/settings" className="nav-link"><Settings size={16} strokeWidth={1.8} /><span>Настройки</span></Link>
          <Link href="/help" className="nav-link"><HelpCircle size={16} strokeWidth={1.8} /><span>Помощь</span></Link>
        </nav>
        <div className="sidebar-bottom">
          <Link href="/help" className="help-card" style={{ textDecoration: "none", cursor: "pointer" }}>
            <div className="help-icon"><HelpCircle size={15} /></div>
            <div><strong>Помощь</strong><span>Документация</span></div></Link>
          <div className="profile-card">
            <div className="profile-avatar">{initials(user?.name || 'АИ')}<div className="online-dot"></div></div>
            <div className="profile-copy"><strong>{user?.name || 'Адвокат Иванов'}</strong><span>{user?.email || 'admin@legalflow.ru'}</span></div>
            <button onClick={logout} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#858ba0', padding: 4 }} title="Выйти"><MoreHorizontal size={17} /></button>
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs"><span>Рабочее пространство</span><ChevronDown size={12} style={{ transform: 'rotate(-90deg)' }} /><strong>Дашборд</strong></div>
          <GlobalSearch />
          <div className="topbar-actions">
            <button onClick={() => setShowClientModal(true)} style={btnSecondary}><Plus size={16} />Клиент</button>
            <button onClick={() => setShowCaseModal(true)} style={btnPrimary}><Plus size={16} />Дело</button>
            
            
          <div style={{ position: 'relative' }}>
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="icon-button notification-button"
              style={{ position: 'relative', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: 8, cursor: 'pointer', color: '#c7cad8' }}
            >
              <Bell size={17} />
              {notifications.length > 0 && (
                <span style={{ position: 'absolute', top: -4, right: -4, width: 16, height: 16, borderRadius: '50%', background: '#ef4444', color: 'white', fontSize: 10, display: 'grid', placeItems: 'center', fontWeight: 700 }}>{notifications.length}</span>
              )}
            </button>
            
            {showNotifications && (
              <div 
                onClick={() => setShowNotifications(false)}
                style={{ position: 'absolute', top: '100%', right: 0, marginTop: 8, width: 340, maxHeight: 400, overflowY: 'auto', background: '#111523', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, padding: 8, zIndex: 1000, boxShadow: '0 10px 40px rgba(0,0,0,0.5)' }}
              >
                <div style={{ padding: '8px 12px 12px', borderBottom: '1px solid rgba(255,255,255,0.08)', marginBottom: 8 }}>
                  <strong style={{ color: '#f0f1f8', fontSize: 14 }}>Уведомления</strong>
                  <span style={{ float: 'right', color: '#858ba0', fontSize: 12 }}>{notifications.length} новых</span>
                </div>
                {notifications.length === 0 ? (
                  <div style={{ padding: 20, textAlign: 'center', color: '#858ba0', fontSize: 13 }}>Нет новых уведомлений</div>
                ) : (
                  notifications.map((n: any) => (
                    <div key={n.id} style={{ padding: '10px 12px', borderRadius: 8, background: n.read ? 'transparent' : 'rgba(124,112,255,0.05)', marginBottom: 4, cursor: 'pointer' }}>
                      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                        <span style={{ fontSize: 18 }}>{n.icon}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 600, color: '#f0f1f8', marginBottom: 2 }}>{n.title}</div>
                          <div style={{ fontSize: 12, color: '#a2a8ba', lineHeight: 1.4 }}>{n.text}</div>
                          <div style={{ fontSize: 10, color: '#656e84', marginTop: 4 }}>{formatTime(n.time)}</div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          <div style={{ position: 'relative' }}>
            <button 
              onClick={() => setShowDropdown(!showDropdown)} 
              className="icon-button"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: 8, cursor: 'pointer', color: '#c7cad8' }}
            >
              <MoreHorizontal size={18} />
            </button>
            
            {showDropdown && (
              <div 
                onClick={() => setShowDropdown(false)}
                style={{ position: 'absolute', top: '100%', right: 0, marginTop: 8, width: 220, background: '#111523', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: 8, zIndex: 1000, boxShadow: '0 10px 40px rgba(0,0,0,0.5)' }}
              >
                <button 
                  onClick={(e) => { e.stopPropagation(); window.location.href = "/profile"; setShowDropdown(false); }}
                  style={{ width: '100%', padding: '10px 12px', background: 'none', border: 'none', color: '#e0e2ec', fontSize: 14, cursor: 'pointer', borderRadius: 6, textAlign: 'left', display: 'flex', alignItems: 'center', gap: 10 }}
                >
                  <span style={{ fontSize: 16 }}>👤</span> Профиль
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); window.location.href = '/settings'; setShowDropdown(false); }}
                  style={{ width: '100%', padding: '10px 12px', background: 'none', border: 'none', color: '#e0e2ec', fontSize: 14, cursor: 'pointer', borderRadius: 6, textAlign: 'left', display: 'flex', alignItems: 'center', gap: 10 }}
                >
                  <span style={{ fontSize: 16 }}>⚙️</span> Настройки
                </button>
                <div style={{ height: 1, background: 'rgba(255,255,255,0.08)', margin: '6px 0' }}></div>
                <button 
                  onClick={(e) => { 
                    e.stopPropagation(); 
                    if (confirm('Выйти из системы?')) {
                      localStorage.removeItem('token');
                      localStorage.removeItem('user');
                      window.location.href = '/login';
                    }
                  }}
                  style={{ width: '100%', padding: '10px 12px', background: 'none', border: 'none', color: '#fca5a5', fontSize: 14, cursor: 'pointer', borderRadius: 6, textAlign: 'left', display: 'flex', alignItems: 'center', gap: 10 }}
                >
                  <span style={{ fontSize: 16 }}>🚪</span> Выйти
                </button>
              </div>
            )}
          </div>
            <button className="top-profile">
              <div className="profile-avatar small">{initials(user?.name || 'АИ')}</div>
              <span className="top-profile-name">{user?.name || 'Адвокат Иванов'}</span>
              <ChevronDown size={13} />
            </button>
          </div>
        </header>

        <div className="dashboard-content">

          {dashboardStats && (
            <DashboardCharts
              casesByStatus={dashboardStats.casesByStatus}
              casesByMonth={dashboardStats.casesByMonth}
              lawyersWorkload={dashboardStats.lawyersWorkload}
            />
          )}

          <div className="welcome-row">
            <div>
              <div className="date-label">{new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase()}</div>
              <h1>Добрый день, {user?.name?.split(' ')[0] || 'Иван'} <span>✦</span></h1>
              <p>Вот что происходит в вашей практике сегодня.</p>
            </div>
            <button className="date-button"><Calendar size={14} />{new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' })}<ChevronDown size={12} /></button>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon indigo"><Briefcase size={16} /></div>
              <div className="stat-topline"><span>Активные дела</span><button className="stat-more"><MoreHorizontal size={16} /></button></div>
              <div className="stat-bottom"><strong>{activeCases}</strong><span className="stat-caption">{newCasesWeek} новых за неделю</span></div>
              <div className="stat-glow indigo"></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon violet"><Calendar size={16} /></div>
              <div className="stat-topline"><span>Ближайшие дедлайны</span><button className="stat-more"><MoreHorizontal size={16} /></button></div>
              <div className="stat-bottom"><strong>{upcomingDeadlines}</strong><span className="stat-caption">На этой неделе</span></div>
              <div className="stat-glow violet"></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon teal"><Users size={16} /></div>
              <div className="stat-topline"><span>Всего клиентов</span><button className="stat-more"><MoreHorizontal size={16} /></button></div>
              <div className="stat-bottom"><strong>{clients.length}</strong><span className="stat-caption">{newClientsMonth} новых в этом месяце</span></div>
              <div className="stat-glow teal"></div>
            </div>
          </div>

          <div className="content-grid">
            <div className="panel cases-panel">
              <div className="panel-heading">
                <div><div className="eyebrow">ОБЗОР</div><h2>Последние дела</h2><p>Отслеживайте движение дел и ближайшие события</p></div>
                <button onClick={() => setShowCaseModal(true)} style={btnPrimary}><Plus size={14} />Новое дело</button>
              </div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Название дела</th><th>Клиент</th><th>Статус</th><th>Дедлайн</th><th></th></tr></thead>
                  <tbody>
                    {cases.slice(0, 5).map((c) => (
                      <tr key={c.id}>
                        <td>
                          <div className="case-name">
                            <div className={'case-avatar ' + statusColor(c.status)}>{initials(c.title)}</div>
                            <div className="case-title">{c.title}<small>Обновлено {formatDate(c.createdAt)}</small></div>
                          </div>
                        </td>
                        <td className="client-name">{c.client?.name || '—'}</td>
                        <td><span className={'status-badge ' + statusColor(c.status)}><span className="status-dot"></span>{statusLabel(c.status)}</span></td>
                        <td>{c.deadline ? <div className="deadline"><Calendar size={12} />{formatDate(c.deadline)}</div> : '—'}</td>
                        <td><button className="row-action"><MoreHorizontal size={15} /></button></td>
                      </tr>
                    ))}
                    {cases.length === 0 && <tr><td colSpan={5} style={{ textAlign: 'center', color: '#81889c', height: 80 }}>Дел пока нет — нажмите «+ Новое дело»</td></tr>}
                  </tbody>
                </table>
              </div>
              <div className="table-footer"><span>Показано <strong>{Math.min(cases.length, 5)}</strong> из <strong>{cases.length}</strong> дел</span></div>
            </div>

            <div className="panel quick-panel">
              <div className="panel-heading quick-heading"><div><div className="eyebrow">БЫСТРЫЙ ДОСТУП</div><h2>Быстрые действия <span className="sparkle">✦</span></h2></div></div>
              <button className="create-case" onClick={() => setShowCaseModal(true)}>
                <div className="plus-icon"><Plus size={15} /></div>
                <span><strong>Создать новое дело</strong><small>Начните вести новое дело</small></span>
              </button>
              <button className="create-case" onClick={() => setShowClientModal(true)} style={{ background: 'linear-gradient(110deg,rgba(56,190,163,.15),rgba(56,190,163,.08))', borderColor: 'rgba(56,190,163,.3)' }}>
                <div className="plus-icon" style={{ background: 'linear-gradient(145deg,#38bea3,#2a9d8f)' }}><Users size={15} /></div>
                <span><strong>Добавить клиента</strong><small>Новый физический или юр. клиент</small></span>
              </button>
              <div className="upload-area" onClick={() => alert('Загрузка документов — на следующем шаге')}>
                <div className="upload-icon"><Upload size={16} /></div>
                <strong>Загрузить документ</strong>
                <div className="upload-hint">Перетащите файл сюда или <u>выберите</u></div>
                <div className="file-types">PDF, DOCX или JPG · до 25 МБ</div>
              </div>
              <div className="quick-note">
                <div className="note-check"><Check size={12} /></div>
                <span><strong>Все системы работают</strong><small>API: ${process.env.NEXT_PUBLIC_API_URL?.replace('http://', '').replace('https://', '') || 'localhost:3001'} · PostgreSQL</small></span>
              </div>
            </div>
          </div>

          <div className="dashboard-footer"><span>© 2026 LegalFlow CRM</span><span><Check size={12} />Next.js + Prisma + PostgreSQL</span></div>
        </div>
      </main>

      {/* MODAL: CLIENT */}
      {showClientModal && (
        <div onClick={() => setShowClientModal(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(5,8,15,0.75)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <form onClick={(e) => e.stopPropagation()} onSubmit={createClient} style={{ width: '100%', maxWidth: 480, padding: 28, borderRadius: 14, background: '#111523', border: '1px solid rgba(255,255,255,0.1)', position: 'relative' }}>
            <button type="button" onClick={() => setShowClientModal(false)} style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', color: '#858ba0', cursor: 'pointer' }}><X size={18} /></button>
            <h3 style={{ margin: '0 0 4px', color: '#f0f1f8', fontSize: 18 }}>Новый клиент</h3>
            <p style={{ margin: '0 0 18px', color: '#8990a4', fontSize: 12 }}>Данные сохранятся в базе PostgreSQL</p>
            {error && <div style={{ padding: 10, borderRadius: 8, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#fca5a5', fontSize: 13, marginBottom: 14 }}>{error}</div>}
            <label style={labelStyle}>Имя / Название *</label>
            <input value={clientForm.name} onChange={(e) => setClientForm({ ...clientForm, name: e.target.value })} placeholder="Иванов Иван Иванович или ООО Ромашка" required style={inputStyle} />
            <label style={labelStyle}>Тип клиента</label>
            <select value={clientForm.type} onChange={(e) => setClientForm({ ...clientForm, type: e.target.value })} style={inputStyle}>
              <option value="individual">Физическое лицо</option>
              <option value="legal">Юридическое лицо</option>
            </select>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div><label style={labelStyle}>Телефон</label><input value={clientForm.phone} onChange={(e) => setClientForm({ ...clientForm, phone: e.target.value })} placeholder="+7 (999) 123-45-67" style={inputStyle} /></div>
              <div><label style={labelStyle}>Email</label><input value={clientForm.email} onChange={(e) => setClientForm({ ...clientForm, email: e.target.value })} placeholder="email@example.com" style={inputStyle} /></div>
            </div>
            <label style={labelStyle}>Адрес</label>
            <input value={clientForm.address} onChange={(e) => setClientForm({ ...clientForm, address: e.target.value })} placeholder="г. Москва, ул. Ленина, д. 1" style={inputStyle} />
            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button type="button" onClick={() => setShowClientModal(false)} style={{ ...btnSecondary, flex: 1 }}>Отмена</button>
              <button type="submit" disabled={saving} style={{ ...btnPrimary, flex: 2, opacity: saving ? 0.6 : 1 }}>{saving ? 'Создание...' : 'Создать клиента'}</button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: CASE */}
      {showCaseModal && (
        <div onClick={() => setShowCaseModal(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(5,8,15,0.75)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <form onClick={(e) => e.stopPropagation()} onSubmit={createCase} style={{ width: '100%', maxWidth: 520, padding: 28, borderRadius: 14, background: '#111523', border: '1px solid rgba(255,255,255,0.1)', position: 'relative' }}>
            <button type="button" onClick={() => setShowCaseModal(false)} style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', color: '#858ba0', cursor: 'pointer' }}><X size={18} /></button>
            <h3 style={{ margin: '0 0 4px', color: '#f0f1f8', fontSize: 18 }}>Новое дело</h3>
            <p style={{ margin: '0 0 18px', color: '#8990a4', fontSize: 12 }}>Дело будет привязано к вашему аккаунту автоматически</p>
            {error && <div style={{ padding: 10, borderRadius: 8, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#fca5a5', fontSize: 13, marginBottom: 14 }}>{error}</div>}
            <label style={labelStyle}>Название дела *</label>
            <input value={caseForm.title} onChange={(e) => setCaseForm({ ...caseForm, title: e.target.value })} placeholder="Иск о взыскании задолженности" required style={inputStyle} />
            <label style={labelStyle}>Клиент *</label>
            <select value={caseForm.clientId} onChange={(e) => setCaseForm({ ...caseForm, clientId: e.target.value })} required style={inputStyle}>
              <option value="">— выберите клиента —</option>
              {clients.map((cl) => <option key={cl.id} value={cl.id}>{cl.name}</option>)}
            </select>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div><label style={labelStyle}>Статус</label><select value={caseForm.status} onChange={(e) => setCaseForm({ ...caseForm, status: e.target.value })} style={inputStyle}><option value="New">Новое</option><option value="InProgress">В работе</option><option value="Court">Суд</option><option value="Closed">Завершено</option></select></div>
              <div><label style={labelStyle}>Дедлайн</label><input type="date" value={caseForm.deadline} onChange={(e) => setCaseForm({ ...caseForm, deadline: e.target.value })} style={inputStyle} /></div>
            </div>
            <label style={labelStyle}>Описание</label>
            <textarea value={caseForm.description} onChange={(e) => setCaseForm({ ...caseForm, description: e.target.value })} rows={3} style={{ ...inputStyle, resize: 'vertical' }} />
            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button type="button" onClick={() => setShowCaseModal(false)} style={{ ...btnSecondary, flex: 1 }}>Отмена</button>
              <button type="submit" disabled={saving} style={{ ...btnPrimary, flex: 2, opacity: saving ? 0.6 : 1 }}>{saving ? 'Создание...' : 'Создать дело'}</button>
            </div>
          </form>
        </div>
      )}
      <AIChat isOpen={showAIChat} onClose={() => setShowAIChat(false)} />
    </div>
  );
}