'use client';

import { useEffect, useState } from 'react';
import GlobalSearch from '../../components/GlobalSearch';
import Link from 'next/link';
import {Scale, LayoutDashboard, Users, Briefcase, FileText, Settings, Bell, ChevronDown, MoreHorizontal, X, HelpCircle, Shield, Save, User, Lock, Mail, Phone, Calendar } from 'lucide-react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://${process.env.NEXT_PUBLIC_API_URL?.replace('http://', '').replace('https://', '') || 'localhost:3001'}'

export default function SettingsPage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [passwordForm, setPasswordForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  useEffect(() => {
    const u = localStorage.getItem('user');
    if (u) {
      const parsed = JSON.parse(u);
      setUser(parsed);
      setForm({ name: parsed.name || '', email: parsed.email || '', phone: parsed.phone || '' });
    }
    setLoading(false);
  }, []);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(API + '/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json; charset=utf-8', Authorization: 'Bearer ' + token },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Ошибка сохранения');
      const updated = { ...user, ...form };
      localStorage.setItem('user', JSON.stringify(updated));
      setUser(updated);
      setMessage('✅ Профиль сохранён');
    } catch (err: any) { setError(err.message); }
    finally { setSaving(false); }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError('Пароли не совпадают');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      setError('Пароль должен быть не менее 6 символов');
      return;
    }
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(API + '/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ oldPassword: passwordForm.oldPassword, newPassword: passwordForm.newPassword }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Ошибка смены пароля');
      setMessage('✅ Пароль изменён');
      setShowPasswordModal(false);
      setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err: any) { setError(err.message); }
    finally { setSaving(false); }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  const initials = (n: string) => n?.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '??';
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
          <Link href="/clients" className="nav-link"><Users size={16} strokeWidth={1.8} /><span>Клиенты</span></Link>
          <Link href="/cases" className="nav-link"><Briefcase size={16} strokeWidth={1.8} /><span>Дела</span></Link>
          <Link href="/documents" className="nav-link"><FileText size={16} strokeWidth={1.8} /><span>Документы</span></Link>
          <Link href="/calendar" className="nav-link"><Calendar size={16} strokeWidth={1.8} /><span>Календарь</span></Link>
        </nav>
        <div className="nav-label tools-label">УПРАВЛЕНИЕ</div>
        <nav className="side-nav"><Link href="/settings" className="nav-link active"><Settings size={16} strokeWidth={1.8} /><span>Настройки</span></Link></nav>
        <div className="sidebar-bottom">
          <Link href="/help" className="help-card" style={{ textDecoration: "none", cursor: "pointer" }}><div className="help-icon"><HelpCircle size={15} /></div><div><strong>Помощь</strong><span>Документация</span></div></Link>
          <div className="profile-card"><div className="profile-avatar">{initials(user?.name)}<div className="online-dot"></div></div><div className="profile-copy"><strong>{user?.name || 'Пользователь'}</strong><span>{user?.email || ''}</span></div></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs"><span>Рабочее пространство</span><ChevronDown size={12} style={{ transform: 'rotate(-90deg)' }} /><strong>Настройки</strong></div>
          <GlobalSearch />
          <div className="topbar-actions">
            <button className="icon-button notification-button"><Bell size={17} /><span></span></button>
          </div>
        </header>

        <div className="dashboard-content" style={{ maxWidth: 720 }}>
          <div className="welcome-row">
            <div><div className="date-label">НАСТРОЙКИ</div><h1>Профиль и настройки <span>✦</span></h1><p>Управление аккаунтом и параметрами системы</p></div>
          </div>

          {message && <div style={{ padding: 12, borderRadius: 8, background: 'rgba(53,183,125,0.1)', border: '1px solid rgba(53,183,125,0.3)', color: '#69d1a1', marginBottom: 20 }}>{message}</div>}
          {error && <div style={{ padding: 12, borderRadius: 8, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#fca5a5', marginBottom: 20 }}>{error}</div>}

          {/* Профиль */}
          <div style={{ padding: 24, borderRadius: 12, background: 'rgba(17,21,35,0.88)', border: '1px solid rgba(255,255,255,0.075)', marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
              <div style={{ width: 64, height: 64, borderRadius: 16, background: 'linear-gradient(145deg,#7c70ff,#5945d5)', display: 'grid', placeItems: 'center', fontSize: 22, fontWeight: 700, color: 'white' }}>{initials(user?.name)}</div>
              <div>
                <div style={{ fontSize: 18, fontWeight: 600, color: '#f0f1f8' }}>{user?.name || 'Пользователь'}</div>
                <div style={{ fontSize: 13, color: '#858ba0' }}>{user?.email || ''} · {user?.role === 'admin' ? 'Администратор' : 'Юрист'}</div>
              </div>
            </div>
            <form onSubmit={saveProfile}>
              <label style={labelStyle}><User size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />Имя</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={inputStyle} />
              <label style={labelStyle}><Mail size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />Email</label>
              <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} style={inputStyle} />
              <label style={labelStyle}><Phone size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />Телефон</label>
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+7 (999) 123-45-67" style={inputStyle} />
              <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
                <button type="submit" disabled={saving} style={{ ...btnPrimary, opacity: saving ? 0.6 : 1 }}>{saving ? 'Сохранение...' : <><Save size={14} />Сохранить</>}</button>
              </div>
            </form>
          </div>

          {/* Безопасность */}
          <div style={{ padding: 24, borderRadius: 12, background: 'rgba(17,21,35,0.88)', border: '1px solid rgba(255,255,255,0.075)', marginBottom: 20 }}>
            <h2 style={{ margin: '0 0 16px', fontSize: 16, color: '#f0f1f8' }}><Lock size={16} style={{ verticalAlign: 'middle', marginRight: 8 }} />Безопасность</h2>
            <button onClick={() => setShowPasswordModal(true)} style={btnSecondary}><Lock size={14} />Сменить пароль</button>
          </div>

          {/* Выход */}
          <div style={{ padding: 24, borderRadius: 12, background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.2)' }}>
            <h2 style={{ margin: '0 0 8px', fontSize: 16, color: '#fca5a5' }}>Опасная зона</h2>
            <p style={{ margin: '0 0 16px', fontSize: 13, color: '#858ba0' }}>Выйти из системы на этом устройстве</p>
            <button onClick={logout} style={{ padding: '10px 18px', borderRadius: 8, border: '1px solid rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.1)', color: '#fca5a5', cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>Выйти из аккаунта</button>
          </div>
        </div>
      </main>

      {/* Модалка смены пароля */}
      {showPasswordModal && (
        <div onClick={() => setShowPasswordModal(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(5,8,15,0.75)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <form onClick={(e) => e.stopPropagation()} onSubmit={changePassword} style={{ width: '100%', maxWidth: 420, padding: 28, borderRadius: 14, background: '#111523', border: '1px solid rgba(255,255,255,0.1)', position: 'relative' }}>
            <button type="button" onClick={() => setShowPasswordModal(false)} style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', color: '#858ba0', cursor: 'pointer' }}><X size={18} /></button>
            <h3 style={{ margin: '0 0 18px', color: '#f0f1f8', fontSize: 18 }}>Смена пароля</h3>
            <label style={labelStyle}>Текущий пароль</label>
            <input type="password" value={passwordForm.oldPassword} onChange={(e) => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })} required style={inputStyle} />
            <label style={labelStyle}>Новый пароль</label>
            <input type="password" value={passwordForm.newPassword} onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} required style={inputStyle} />
            <label style={labelStyle}>Подтвердите пароль</label>
            <input type="password" value={passwordForm.confirmPassword} onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} required style={inputStyle} />
            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button type="button" onClick={() => setShowPasswordModal(false)} style={{ ...btnSecondary, flex: 1 }}>Отмена</button>
              <button type="submit" disabled={saving} style={{ ...btnPrimary, flex: 2, opacity: saving ? 0.6 : 1 }}>{saving ? 'Сохранение...' : 'Сменить пароль'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}