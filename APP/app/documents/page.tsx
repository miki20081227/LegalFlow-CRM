'use client';

import { useEffect, useState } from 'react';
import GlobalSearch from '../../components/GlobalSearch';
import Link from 'next/link';
import {Scale, LayoutDashboard, Users, Briefcase, FileText, Settings, Search, Bell, ChevronDown, Plus, X, HelpCircle, Shield, Upload, Download, Trash2, File, FolderOpen, Calendar } from 'lucide-react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://${process.env.NEXT_PUBLIC_API_URL?.replace('http://', '').replace('https://', '') || 'localhost:3001'}'

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [cases, setCases] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', caseId: '', description: '' });
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [filterCase, setFilterCase] = useState('all');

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
      const [docs, cs] = await Promise.all([
        fetch(API + '/api/documents', { headers: h }).then(r => r.json()),
        fetch(API + '/api/cases', { headers: h }).then(r => r.json()),
      ]);
      setDocuments(docs.data || []);
      setCases(cs.data || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!file) { setError('Выберите файл'); return; }
    if (!form.title) { setError('Укажите название'); return; }
    setUploading(true);
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', form.title);
      formData.append('description', form.description || '');
      if (form.caseId) formData.append('caseId', form.caseId);

      const res = await fetch(API + '/api/documents/upload', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + token },
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Ошибка загрузки');
      setShowModal(false);
      setForm({ title: '', caseId: '', description: '' });
      setFile(null);
      await load();
    } catch (err: any) { setError(err.message); }
    finally { setUploading(false); }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Удалить документ "${title}"?`)) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(API + '/api/documents/' + id, {
        method: 'DELETE',
        headers: { Authorization: 'Bearer ' + token },
      });
      if (!res.ok) { const j = await res.json(); throw new Error(j.error); }
      await load();
    } catch (err: any) { alert('Ошибка: ' + err.message); }
  };

  const downloadDoc = (doc: any) => {
    const url = API + '/uploads/' + doc.filename;
    const a = document.createElement('a');
    a.href = url;
    a.download = doc.originalName || doc.filename;
    a.click();
  };

  const filtered = documents.filter(d => filterCase === 'all' || d.caseId === filterCase);
  const initials = (n: string) => n?.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '??';
  const formatDate = (d: string) => new Date(d).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });
  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' Б';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' КБ';
    return (bytes / (1024 * 1024)).toFixed(1) + ' МБ';
  };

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
          <Link href="/documents" className="nav-link active"><FileText size={16} strokeWidth={1.8} /><span>Документы</span></Link>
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
          <div className="breadcrumbs"><span>Рабочее пространство</span><ChevronDown size={12} style={{ transform: 'rotate(-90deg)' }} /><strong>Документы</strong></div>
          <GlobalSearch />
          <div className="topbar-actions">
            <button onClick={() => setShowModal(true)} style={btnPrimary}><Upload size={16} />Загрузить</button>
            <button className="icon-button notification-button"><Bell size={17} /><span></span></button>
          </div>
        </header>

        <div className="dashboard-content">
          <div className="welcome-row">
            <div><div className="date-label">ДОКУМЕНТЫ</div><h1>Библиотека документов <span>✦</span></h1><p>Всего: <strong>{documents.length}</strong> · Показано: <strong>{filtered.length}</strong></p></div>
          </div>

          <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
            <select value={filterCase} onChange={(e) => setFilterCase(e.target.value)} style={{ ...inputStyle, width: 300 }}>
              <option value="all">Все дела</option>
              {cases.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>

          <div style={{ borderRadius: 12, overflow: 'hidden', background: 'rgba(17,21,35,0.88)', border: '1px solid rgba(255,255,255,0.075)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'rgba(255,255,255,0.018)' }}>
                  {['Название', 'Дело', 'Размер', 'Дата', 'Действия'].map((h) => (
                    <th key={h} style={{ textAlign: 'left', padding: '12px 24px', fontSize: 11, color: '#81889c', fontWeight: 500, textTransform: 'uppercase', letterSpacing: 0.5 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((d) => {
                  const docCase = cases.find((c) => c.id === d.caseId);
                  return (
                    <tr key={d.id} style={{ borderTop: '1px solid rgba(255,255,255,0.045)' }}>
                      <td style={{ padding: '16px 24px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div style={{ width: 36, height: 36, borderRadius: 8, background: 'rgba(124,112,255,0.15)', display: 'grid', placeItems: 'center' }}><File size={16} style={{ color: '#7c70ff' }} /></div>
                          <div>
                            <div style={{ fontSize: 14, fontWeight: 500, color: '#f0f1f8' }}>{d.title || d.originalName}</div>
                            {d.description && <div style={{ fontSize: 11, color: '#858ba0', marginTop: 2 }}>{d.description}</div>}
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '16px 24px', fontSize: 13, color: '#a2a8ba' }}>{docCase?.title || '—'}</td>
                      <td style={{ padding: '16px 24px', fontSize: 13, color: '#a2a8ba' }}>{formatSize(d.size || 0)}</td>
                      <td style={{ padding: '16px 24px', fontSize: 13, color: '#a2a8ba' }}>{formatDate(d.createdAt)}</td>
                      <td style={{ padding: '16px 24px' }}>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button onClick={() => downloadDoc(d)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#858ba0', padding: 6, borderRadius: 6 }} title="Скачать"><Download size={14} /></button>
                          <button onClick={() => handleDelete(d.id, d.title || d.originalName)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#858ba0', padding: 6, borderRadius: 6 }} title="Удалить"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && <tr><td colSpan={5} style={{ padding: 40, textAlign: 'center', color: '#81889c' }}><FolderOpen size={32} style={{ marginBottom: 12, opacity: 0.5 }} /><div>Документы не найдены</div></td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {showModal && (
        <div onClick={() => setShowModal(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(5,8,15,0.75)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <form onClick={(e) => e.stopPropagation()} onSubmit={handleUpload} style={{ width: '100%', maxWidth: 480, padding: 28, borderRadius: 14, background: '#111523', border: '1px solid rgba(255,255,255,0.1)', position: 'relative' }}>
            <button type="button" onClick={() => setShowModal(false)} style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', color: '#858ba0', cursor: 'pointer' }}><X size={18} /></button>
            <h3 style={{ margin: '0 0 4px', color: '#f0f1f8', fontSize: 18 }}>Загрузить документ</h3>
            <p style={{ margin: '0 0 18px', color: '#8990a4', fontSize: 12 }}>PDF, DOCX, JPG до 25 МБ</p>
            {error && <div style={{ padding: 10, borderRadius: 8, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#fca5a5', fontSize: 13, marginBottom: 14 }}>{error}</div>}
            <label style={labelStyle}>Название *</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required placeholder="Исковое заявление..." style={inputStyle} />
            <label style={labelStyle}>Дело</label>
            <select value={form.caseId} onChange={(e) => setForm({ ...form, caseId: e.target.value })} style={inputStyle}>
              <option value="">— не привязано —</option>
              {cases.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
            <label style={labelStyle}>Описание</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} style={{ ...inputStyle, resize: 'vertical' }} />
            <label style={labelStyle}>Файл *</label>
            <div style={{ border: '2px dashed rgba(124,112,255,0.3)', borderRadius: 10, padding: 20, textAlign: 'center', cursor: 'pointer', background: 'rgba(124,112,255,0.05)' }} onClick={() => document.getElementById('file-input')?.click()}>
              <Upload size={24} style={{ color: '#7c70ff', marginBottom: 8 }} />
              <div style={{ fontSize: 13, color: '#c7cad8' }}>{file ? file.name : 'Нажмите или перетащите файл'}</div>
              <input id="file-input" type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" style={{ display: 'none' }} onChange={(e) => setFile(e.target.files?.[0] || null)} />
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button type="button" onClick={() => setShowModal(false)} style={{ ...btnSecondary, flex: 1 }}>Отмена</button>
              <button type="submit" disabled={uploading} style={{ ...btnPrimary, flex: 2, opacity: uploading ? 0.6 : 1 }}>{uploading ? 'Загрузка...' : <><Upload size={14} />Загрузить</>}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
