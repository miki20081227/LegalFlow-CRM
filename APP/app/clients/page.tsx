'use client';

import { useEffect, useState } from 'react';
import GlobalSearch from '../../components/GlobalSearch';
import Link from 'next/link';
import {Scale, LayoutDashboard, Users, Briefcase, FileText, Settings, Search, Bell, ChevronDown, MoreHorizontal, Plus, X, HelpCircle, Shield, Phone, Mail, MapPin, Edit2, Trash2, Calendar } from 'lucide-react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://${process.env.NEXT_PUBLIC_API_URL?.replace('http://', '').replace('https://', '') || 'localhost:3001'}'

export default function ClientsPage() {
  const [clients, setClients] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editingClient, setEditingClient] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', type: 'individual', phone: '', email: '', address: '' });

  useEffect(() => {
    const u = localStorage.getItem('user');
    if (u) setUser(JSON.parse(u));
    load();
  }, []);

  const load = async () => {
    const token = localStorage.getItem('token');
    if (!token) { window.location.href = '/login'; return; }
    try {
      const res = await fetch(API + '/api/clients', { headers: { Authorization: 'Bearer ' + token } });
      const json = await res.json();
      setClients(json.data || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const openCreate = () => {
    setEditingClient(null);
    setForm({ name: '', type: 'individual', phone: '', email: '', address: '' });
    setError('');
    setShowModal(true);
  };

  const openEdit = (client: any) => {
    setEditingClient(client);
    setForm({ 
      name: client.name, 
      type: client.type, 
      phone: client.phone || '', 
      email: client.email || '', 
      address: client.address || '' 
    });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const token = localStorage.getItem('token');
    if (!form.name) { setError('Укажите имя клиента'); return; }
    setSaving(true);
    try {
      const url = editingClient ? API + '/api/clients/' + editingClient.id : API + '/api/clients';
      const method = editingClient ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json; charset=utf-8', Authorization: 'Bearer ' + token },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Ошибка');
      setShowModal(false);
      setEditingClient(null);
      setForm({ name: '', type: 'individual', phone: '', email: '', address: '' });
      await load();
    } catch (err: any) { setError(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm('Удалить клиента "' + name + '"? Это действие нельзя отменить.')) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(API + '/api/clients/' + id, {
        method: 'DELETE',
        headers: { Authorization: 'Bearer ' + token },
      });
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || 'Ошибка удаления');
      }
      await load();
    } catch (err: any) {
      alert('Ошибка: ' + err.message);
    }
  };

  const filtered = clients.filter((c) => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) || (c.email || '').toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === 'all' || c.type === filterType;
    return matchSearch && matchType;
  });

  const initials = (n: string) => n.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const typeLabels: Record<string, string> = { individual: 'Физ. лицо', legal: 'Юр. лицо' };

  const inputStyle: React.CSSProperties = { width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: '#e8eaf2', fontSize: 14, outline: 'none', boxSizing: 'border-box' };
  const labelStyle: React.CSSProperties = { display: 'block', fontSize: 12, color: '#c7cad8', marginBottom: 6, marginTop: 12 };
  const btnPrimary: React.CSSProperties = { padding: '10px 18px', borderRadius: 8, border: 'none', background: 'linear-gradient(to right,#7c70ff,#5945d5)', color: 'white', fontWeight: 600, cursor: 'pointer', fontSize: 14, display: 'inline-flex', alignItems: 'center', gap: 6 };
  const btnSecondary: React.CSSProperties = { padding: '10px 18px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.12)', background: 'transparent', color: '#c7cad8', cursor: 'pointer', fontSize: 14, display: 'inline-flex', alignItems: 'center', gap: 6 };

  if (loading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#090d18', color: '#f0f1f8' }}>Загрузка...</div>;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark"><Scale size={17} strokeWidth={2.2} /></div><span>legal<span className="brand-light">flow</span></span></div>
        <div className="workspace-switcher"><div className="workspace-avatar"><Shield size={17} /></div><div className="workspace-copy"><span>Рабочее пространство</span><strong>Юридическая фирма</strong></div><ChevronDown className="workspace-chevron" size={14} /></div>
        <div className="nav-label">РАБОЧЕЕ</div>
        <nav className="side-nav">
          <Link href="/" className="nav-link"><LayoutDashboard size={16} strokeWidth={1.8} /><span>Дашборд</span></Link>
          <Link href="/clients" className="nav-link active"><Users size={16} strokeWidth={1.8} /><span>Клиенты</span></Link>
          <Link href="/cases" className="nav-link"><Briefcase size={16} strokeWidth={1.8} /><span>Дела</span></Link>
          <Link href="/documents" className="nav-link"><FileText size={16} strokeWidth={1.8} /><span>Документы</span></Link>
          <Link href="/calendar" className="nav-link"><Calendar size={16} strokeWidth={1.8} /><span>Календарь</span></Link>
        </nav>
        <div className="nav-label tools-label">УПРАВЛЕНИЕ</div>
        <nav className="side-nav"><Link href="/settings" className="nav-link"><Settings size={16} strokeWidth={1.8} /><span>Настройки</span></Link>
          <Link href="/help" className="nav-link"><HelpCircle size={16} strokeWidth={1.8} /><span>Помощь</span></Link></nav>
        <div className="sidebar-bottom">
          <Link href="/help" className="help-card" style={{ textDecoration: "none", cursor: "pointer" }}><div className="help-icon"><HelpCircle size={15} /></div><div><strong>Помощь</strong><span>Документация</span></div></Link>
          <div className="profile-card"><div className="profile-avatar">{initials(user?.name || 'АИ')}<div className="online-dot"></div></div><div className="profile-copy"><strong>{user?.name || 'Адвокат Иванов'}</strong><span>{user?.email || 'admin@legalflow.ru'}</span></div></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs"><span>Рабочее пространство</span><ChevronDown size={12} style={{ transform: 'rotate(-90deg)' }} /><strong>Клиенты</strong></div>
          <GlobalSearch />
          <div className="topbar-actions">
            <button onClick={openCreate} style={btnPrimary}><Plus size={16} />Новый клиент</button>
            <button className="icon-button notification-button"><Bell size={17} /><span></span></button>
          </div>
        </header>

        <div className="dashboard-content">
          <div className="welcome-row">
            <div><div className="date-label">КЛИЕНТЫ</div><h1>База клиентов <span>✦</span></h1><p>Всего: <strong>{clients.length}</strong> · Показано: <strong>{filtered.length}</strong></p></div>
          </div>

          <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#81889c' }} />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Поиск по имени или email..." style={{ ...inputStyle, paddingLeft: 38 }} />
            </div>
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)} style={{ ...inputStyle, width: 200 }}>
              <option value="all">Все типы</option>
              <option value="individual">Физ. лица</option>
              <option value="legal">Юр. лица</option>
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
            {filtered.map((c) => (
              <div key={c.id} style={{ padding: 20, borderRadius: 12, background: 'rgba(17,21,35,0.88)', border: '1px solid rgba(255,255,255,0.075)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 10, background: 'linear-gradient(145deg,#7c70ff,#5945d5)', display: 'grid', placeItems: 'center', fontSize: 15, fontWeight: 700, color: 'white' }}>{initials(c.name)}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 15, fontWeight: 600, color: '#f0f1f8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.name}</div>
                    <div style={{ fontSize: 11, color: '#858ba0', marginTop: 2 }}>{typeLabels[c.type] || c.type}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button onClick={() => openEdit(c)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#858ba0', padding: 6, borderRadius: 6 }} title="Редактировать">
                      <Edit2 size={14} />
                    </button>
                    <button onClick={() => handleDelete(c.id, c.name)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#858ba0', padding: 6, borderRadius: 6 }} title="Удалить">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                {c.email && <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#a2a8ba', marginBottom: 6 }}><Mail size={13} /><span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.email}</span></div>}
                {c.phone && <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#a2a8ba', marginBottom: 6 }}><Phone size={13} />{c.phone}</div>}
                {c.address && <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#a2a8ba' }}><MapPin size={13} /><span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.address}</span></div>}
              </div>
            ))}
            {filtered.length === 0 && <div style={{ gridColumn: '1/-1', padding: 40, textAlign: 'center', color: '#81889c', background: 'rgba(17,21,35,0.88)', borderRadius: 12, border: '1px dashed rgba(255,255,255,0.1)' }}>Клиенты не найдены</div>}
          </div>
        </div>
      </main>

      {showModal && (
        <div onClick={() => setShowModal(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(5,8,15,0.75)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <form onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit} style={{ width: '100%', maxWidth: 480, padding: 28, borderRadius: 14, background: '#111523', border: '1px solid rgba(255,255,255,0.1)', position: 'relative' }}>
            <button type="button" onClick={() => setShowModal(false)} style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', color: '#858ba0', cursor: 'pointer' }}><X size={18} /></button>
            <h3 style={{ margin: '0 0 4px', color: '#f0f1f8', fontSize: 18 }}>{editingClient ? 'Редактировать клиента' : 'Новый клиент'}</h3>
            <p style={{ margin: '0 0 18px', color: '#8990a4', fontSize: 12 }}>{editingClient ? 'Измените данные клиента' : 'Данные сохранятся в PostgreSQL'}</p>
            {error && <div style={{ padding: 10, borderRadius: 8, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#fca5a5', fontSize: 13, marginBottom: 14 }}>{error}</div>}
            <label style={labelStyle}>Имя / Название *</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Иванов Иван Иванович или ООО Ромашка" required style={inputStyle} />
            <label style={labelStyle}>Тип клиента</label>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} style={inputStyle}>
              <option value="individual">Физическое лицо</option>
              <option value="legal">Юридическое лицо</option>
            </select>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div><label style={labelStyle}>Телефон</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+7 (999) 123-45-67" style={inputStyle} /></div>
              <div><label style={labelStyle}>Email</label><input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@example.com" style={inputStyle} /></div>
            </div>
            <label style={labelStyle}>Адрес</label>
            <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="г. Москва, ул. Ленина, д. 1" style={inputStyle} />
            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button type="button" onClick={() => setShowModal(false)} style={{ ...btnSecondary, flex: 1 }}>Отмена</button>
              <button type="submit" disabled={saving} style={{ ...btnPrimary, flex: 2, opacity: saving ? 0.6 : 1 }}>{saving ? 'Сохранение...' : (editingClient ? 'Сохранить' : 'Создать клиента')}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}