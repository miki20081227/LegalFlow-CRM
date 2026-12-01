'use client';

import { useEffect, useState } from 'react';
import GlobalSearch from '../../components/GlobalSearch';
import Link from 'next/link';
import { Scale, LayoutDashboard, Users, Briefcase, FileText, Settings, Bell, ChevronDown, HelpCircle, Shield, Edit, Mail, Phone, Calendar, Briefcase as BriefcaseIcon, FolderOpen, Award } from 'lucide-react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://${process.env.NEXT_PUBLIC_API_URL?.replace('http://', '').replace('https://', '') || 'localhost:3001'}'

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState({ cases: 0, clients: 0, documents: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const u = localStorage.getItem('user');
    if (u) setUser(JSON.parse(u));
    loadStats();
  }, []);

  const loadStats = async () => {
    const token = localStorage.getItem('token');
    if (!token) { window.location.href = '/login'; return; }
    try {
      const h = { Authorization: 'Bearer ' + token };
      const [cases, clients, docs] = await Promise.all([
        fetch(API + '/api/cases', { headers: h }).then(r => r.json()).catch(() => ({ data: [] })),
        fetch(API + '/api/clients', { headers: h }).then(r => r.json()).catch(() => ({ data: [] })),
        fetch(API + '/api/documents', { headers: h }).then(r => r.json()).catch(() => ({ data: [] })),
      ]);
      setStats({
        cases: (cases.data || []).length,
        clients: (clients.data || []).length,
        documents: (docs.data || []).length,
      });
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const initials = (n: string) => n?.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '??';
  const formatDate = (d: string) => d ? new Date(d).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }) : '—';

  if (loading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#090d18', color: '#f0f1f8' }}>Загрузка...</div>;

  const cardStyle: React.CSSProperties = { padding: 24, borderRadius: 12, background: 'rgba(17,21,35,0.88)', border: '1px solid rgba(255,255,255,0.075)' };
  const statCard: React.CSSProperties = { padding: 20, borderRadius: 12, background: 'rgba(17,21,35,0.88)', border: '1px solid rgba(255,255,255,0.075)', display: 'flex', alignItems: 'center', gap: 16 };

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
        <nav className="side-nav"><Link href="/settings" className="nav-link"><Settings size={16} strokeWidth={1.8} /><span>Настройки</span></Link>
          <Link href="/help" className="nav-link"><HelpCircle size={16} strokeWidth={1.8} /><span>Помощь</span></Link></nav>
        <div className="sidebar-bottom">
          <Link href="/help" className="help-card" style={{ textDecoration: "none", cursor: "pointer" }}><div className="help-icon"><HelpCircle size={15} /></div><div><strong>Помощь</strong><span>Документация</span></div></Link>
          <div className="profile-card"><div className="profile-avatar">{initials(user?.name)}<div className="online-dot"></div></div><div className="profile-copy"><strong>{user?.name || 'Пользователь'}</strong><span>{user?.email || ''}</span></div></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs"><span>Рабочее пространство</span><ChevronDown size={12} style={{ transform: 'rotate(-90deg)' }} /><strong>Профиль</strong></div>
          <GlobalSearch />
          <div className="topbar-actions">
            <Link href="/settings" style={{ padding: '10px 18px', borderRadius: 8, border: 'none', background: 'linear-gradient(to right,#7c70ff,#5945d5)', color: 'white', fontWeight: 600, cursor: 'pointer', fontSize: 14, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Edit size={14} /> Редактировать
            </Link>
            <button className="icon-button notification-button"><Bell size={17} /><span></span></button>
          </div>
        </header>

        <div className="dashboard-content" style={{ maxWidth: 900 }}>
          <div className="welcome-row">
            <div><div className="date-label">ПРОФИЛЬ</div><h1>Личный кабинет <span>✦</span></h1><p>Информация о пользователе и статистика работы</p></div>
          </div>

          {/* Карточка профиля */}
          <div style={{ ...cardStyle, marginBottom: 20, display: 'flex', gap: 24, alignItems: 'center' }}>
            <div style={{ width: 96, height: 96, borderRadius: 24, background: 'linear-gradient(145deg,#7c70ff,#5945d5)', display: 'grid', placeItems: 'center', fontSize: 36, fontWeight: 700, color: 'white', flexShrink: 0 }}>
              {initials(user?.name)}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 24, fontWeight: 700, color: '#f0f1f8', marginBottom: 4 }}>{user?.name || 'Пользователь'}</div>
              <div style={{ fontSize: 14, color: '#858ba0', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Mail size={14} /> {user?.email || '—'}</span>
                {user?.phone && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Phone size={14} /> {user.phone}</span>}
              </div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 12px', borderRadius: 20, background: user?.role === 'admin' ? 'rgba(124,112,255,0.15)' : 'rgba(53,183,125,0.15)', color: user?.role === 'admin' ? '#aaa0ff' : '#69d1a1', fontSize: 12, fontWeight: 600 }}>
                <Award size={12} />
                {user?.role === 'admin' ? 'Администратор' : 'Юрист'}
              </div>
            </div>
          </div>

          {/* Статистика */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 20 }}>
            <div style={statCard}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(124,112,255,0.15)', display: 'grid', placeItems: 'center' }}>
                <BriefcaseIcon size={22} style={{ color: '#7c70ff' }} />
              </div>
              <div>
                <div style={{ fontSize: 24, fontWeight: 700, color: '#f0f1f8' }}>{stats.cases}</div>
                <div style={{ fontSize: 12, color: '#858ba0' }}>Дел</div>
              </div>
            </div>
            <div style={statCard}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(53,183,125,0.15)', display: 'grid', placeItems: 'center' }}>
                <Users size={22} style={{ color: '#69d1a1' }} />
              </div>
              <div>
                <div style={{ fontSize: 24, fontWeight: 700, color: '#f0f1f8' }}>{stats.clients}</div>
                <div style={{ fontSize: 12, color: '#858ba0' }}>Клиентов</div>
              </div>
            </div>
            <div style={statCard}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(251,191,36,0.15)', display: 'grid', placeItems: 'center' }}>
                <FolderOpen size={22} style={{ color: '#fbbf24' }} />
              </div>
              <div>
                <div style={{ fontSize: 24, fontWeight: 700, color: '#f0f1f8' }}>{stats.documents}</div>
                <div style={{ fontSize: 12, color: '#858ba0' }}>Документов</div>
              </div>
            </div>
          </div>

          {/* Информация */}
          <div style={cardStyle}>
            <h2 style={{ margin: '0 0 16px', fontSize: 16, color: '#f0f1f8', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Shield size={16} /> Информация об аккаунте
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 16 }}>
              <div>
                <div style={{ fontSize: 11, color: '#81889c', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>Email</div>
                <div style={{ fontSize: 14, color: '#e0e2ec' }}>{user?.email || '—'}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#81889c', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>Телефон</div>
                <div style={{ fontSize: 14, color: '#e0e2ec' }}>{user?.phone || 'Не указан'}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#81889c', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>Роль</div>
                <div style={{ fontSize: 14, color: '#e0e2ec' }}>{user?.role === 'admin' ? 'Администратор' : 'Юрист'}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#81889c', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>ID пользователя</div>
                <div style={{ fontSize: 14, color: '#e0e2ec', fontFamily: 'monospace' }}>{user?.id || '—'}</div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
