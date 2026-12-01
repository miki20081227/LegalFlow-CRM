'use client';

import { useEffect, useState } from 'react';
import GlobalSearch from '../../components/GlobalSearch';
import Link from 'next/link';
import {Scale, LayoutDashboard, Users, Briefcase, FileText, Settings, Search, Bell, ChevronDown, Plus, HelpCircle, Shield, MoreHorizontal, Edit, Trash2, Eye, Calendar } from 'lucide-react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://${process.env.NEXT_PUBLIC_API_URL?.replace('http://', '').replace('https://', '') || 'localhost:3001'}'

export default function CasesPage() {
  const [cases, setCases] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', clientId: '', status: 'new' });
  const [clients, setClients] = useState<any[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const u = localStorage.getItem('user');
    if (u) setUser(JSON.parse(u));
    load();
  }, []);

  const load = async () => {
    const token = localStorage.getItem('token');
    if (!token) { window.location.href = '/login'; return; }
    try {
      const h = { Authorization: 'Bearer ' + token };
      const [cs, cl] = await Promise.all([
        fetch(API + '/api/cases', { headers: h }).then(r => r.json()),
        fetch(API + '/api/clients', { headers: h }).then(r => r.json()).catch(() => ({ data: [] })),
      ]);
      setCases(cs.data || []);
      setClients(cl.data || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const createCase = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(API + '/api/cases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Ошибка создания');
      setShowModal(false);
      setForm({ title: '', description: '', clientId: '', status: 'new' });
      await load();
    } catch (err: any) { setError(err.message); }
  };

  const deleteCase = async (id: string, title: string) => {
    if (!confirm('Удалить дело "' + title + '"?')) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(API + '/api/cases/' + id, { method: 'DELETE', headers: { Authorization: 'Bearer ' + token } });
      if (!res.ok) { const j = await res.json(); throw new Error(j.error); }
      await load();
    } catch (err: any) { alert('Ошибка: ' + err.message); }
  };

  const initials = (n: string) => n?.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '??';
  const formatDate = (d: string) => new Date(d).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });

  const statusColors: any = {
    new: { bg: 'rgba(124,112,255,0.15)', color: '#aaa0ff', label: 'Новое' },
    active: { bg: 'rgba(53,183,125,0.15)', color: '#69d1a1', label: 'В работе' },
    closed: { bg: 'rgba(148,163,184,0.15)', color: '#94a3b8', label: 'Закрыто' },
    won: { bg: 'rgba(53,183,125,0.15)', color: '#69d1a1', label: 'Выиграно' },
    lost: { bg: 'rgba(239,68,68,0.15)', color: '#fca5a5', label: 'Проиграно' },
  };

  const inputStyle: React.CSSProperties = { width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: '#e8eaf2', fontSize: 14, outline: 'none', boxSizing: 'border-box' };
  const labelStyle: React.CSSProperties = { display: 'block', fontSize: 12, color: '#c7cad8', marginBottom: 6, marginTop: 12 };
  const btnPrimary: React.CSSProperties = { padding: '10px 18px', borderRadius: 8, border: 'none', background: 'linear-gradient(to right,#7c70ff,#5945d5)', color: 'white', fontWeight: 600, cursor: 'pointer', fontSize: 14, display: 'inline-flex', alignItems: 'center', gap: 6 };

  if (loading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#090d18', color: '#f0f1f8' }}>Загрузка...</div>;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark"><Scale size={17} strokeWidth={2.2} /></div><span>legal<span className="brand-light">flow</span></span></div>
        <div className="workspace-switcher"><div className="workspace-avatar"><Shield size={17} /></div><div className="workspace-copy"><span>Рабочее пространство</span><strong>Юридическая фирма</strong></div><ChevronDown className="workspace-chevron" size={14} /></div>
        <div className="nav-label">РАБОЧЕЕ</div>
        <nav className="side-nav">
          <Link href="/" className="nav-link"><LayoutDashboard size={16} strokeWidth={1.8} /><span>Дашборд</span></Link>
          <Link href="/clients" className="nav-link"><Users size={16} strokeWidth={1.8} /><span>Клиенты</span></Link>
          <Link href="/cases" className="nav-link active"><Briefcase size={16} strokeWidth={1.8} /><span>Дела</span></Link>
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
          <div className="breadcrumbs"><span>Рабочее пространство</span><ChevronDown size={12} style={{ transform: 'rotate(-90deg)' }} /><strong>Дела</strong></div>
          <GlobalSearch />
          <div className="topbar-actions">
            <button onClick={() => setShowModal(true)} style={btnPrimary}><Plus size={16} />Новое дело</button>
            <button className="icon-button notification-button"><Bell size={17} /><span></span></button>
          </div>
        </header>

        <div className="dashboard-content">
          <div className="welcome-row">
            <div><div className="date-label">ДЕЛА</div><h1>Все дела <span>✦</span></h1><p>Всего: <strong>{cases.length}</strong></p></div>
          </div>

          <div style={{ borderRadius: 12, overflow: 'hidden', background: 'rgba(17,21,35,0.88)', border: '1px solid rgba(255,255,255,0.075)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'rgba(255,255,255,0.018)' }}>
                  {['Название', 'Клиент', 'Статус', 'Дата', 'Действия'].map((h) => (
                    <th key={h} style={{ textAlign: 'left', padding: '12px 24px', fontSize: 11, color: '#81889c', fontWeight: 500, textTransform: 'uppercase', letterSpacing: 0.5 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cases.map((c) => {
                  const st = statusColors[c.status] || statusColors.new;
                  const client = clients.find((cl) => cl.id === c.clientId);
                  return (
                    <tr key={c.id} style={{ borderTop: '1px solid rgba(255,255,255,0.045)' }}>
                      <td style={{ padding: '16px 24px' }}>
                        <Link href={'/cases/' + c.id} style={{ fontSize: 14, fontWeight: 500, color: '#f0f1f8', textDecoration: 'none' }}>{c.title}</Link>
                        {c.description && <div style={{ fontSize: 11, color: '#858ba0', marginTop: 2 }}>{c.description.slice(0, 60)}...</div>}
                      </td>
                      <td style={{ padding: '16px 24px', fontSize: 13, color: '#a2a8ba' }}>{client?.name || '—'}</td>
                      <td style={{ padding: '16px 24px' }}>
                        <span style={{ padding: '4px 10px', borderRadius: 12, background: st.bg, color: st.color, fontSize: 11, fontWeight: 600 }}>{st.label}</span>
                      </td>
                      <td style={{ padding: '16px 24px', fontSize: 13, color: '#a2a8ba' }}>{formatDate(c.createdAt)}</td>
                      <td style={{ padding: '16px 24px' }}>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <Link href={'/cases/' + c.id} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#858ba0', padding: 6, borderRadius: 6, textDecoration: 'none' }} title="Открыть"><Eye size={14} /></Link>
                          <button onClick={() => deleteCase(c.id, c.title)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#858ba0', padding: 6, borderRadius: 6 }} title="Удалить"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {cases.length === 0 && <tr><td colSpan={5} style={{ padding: 40, textAlign: 'center', color: '#81889c' }}><Briefcase size={32} style={{ marginBottom: 12, opacity: 0.5 }} /><div>Дел пока нет. Создайте первое!</div></td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {showModal && (
        <div onClick={() => setShowModal(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(5,8,15,0.75)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <form onClick={(e) => e.stopPropagation()} onSubmit={createCase} style={{ width: '100%', maxWidth: 480, padding: 28, borderRadius: 14, background: '#111523', border: '1px solid rgba(255,255,255,0.1)', position: 'relative' }}>
            <button type="button" onClick={() => setShowModal(false)} style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', color: '#858ba0', cursor: 'pointer' }}>✕</button>
            <h3 style={{ margin: '0 0 18px', color: '#f0f1f8', fontSize: 18 }}>Новое дело</h3>
            {error && <div style={{ padding: 10, borderRadius: 8, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#fca5a5', fontSize: 13, marginBottom: 14 }}>{error}</div>}
            <label style={labelStyle}>Название *</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required placeholder="Иванов vs ООО Ромашка" style={inputStyle} />
            <label style={labelStyle}>Клиент</label>
            <select value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })} style={inputStyle}>
              <option value="">— не выбран —</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <label style={labelStyle}>Статус</label>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} style={inputStyle}>
              <option value="new">Новое</option>
              <option value="active">В работе</option>
              <option value="closed">Закрыто</option>
            </select>
            <label style={labelStyle}>Описание</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} style={{ ...inputStyle, resize: 'vertical' }} />
            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '10px 18px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.12)', background: 'transparent', color: '#c7cad8', cursor: 'pointer', fontSize: 14 }}>Отмена</button>
              <button type="submit" style={{ flex: 2, ...btnPrimary }}>Создать</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
