'use client';

import { useEffect, useState } from 'react';
import GlobalSearch from '../../../components/GlobalSearch';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Scale, LayoutDashboard, Users, Briefcase, FileText, Settings, Bell, ChevronDown, HelpCircle, Shield, ArrowLeft, Bot, FileDown, Loader2, Copy, Check, Download, Calendar, Clock } from 'lucide-react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://${process.env.NEXT_PUBLIC_API_URL?.replace('http://', '').replace('https://', '') || 'localhost:3001'}'

export default function CaseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const caseId = params.id as string;

  const [caseData, setCaseData] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // AI states
  const [aiAnalysis, setAiAnalysis] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiModal, setAiModal] = useState(false);
  
  // Document generation states
  const [genModal, setGenModal] = useState(false);
  const [genType, setGenType] = useState('claim');
  const [genLoading, setGenLoading] = useState(false);
  const [genResult, setGenResult] = useState('');
  const [copied, setCopied] = useState(false);

  // Deadline states
  const [deadlineDate, setDeadlineDate] = useState('');
  const [deadlineNote, setDeadlineNote] = useState('');
  const [savingDeadline, setSavingDeadline] = useState(false);

  useEffect(() => {
    const u = localStorage.getItem('user');
    if (u) setUser(JSON.parse(u));
    loadCase();
  }, [caseId]);

  const loadCase = async () => {
    const token = localStorage.getItem('token');
    if (!token) { window.location.href = '/login'; return; }
    try {
      const h = { Authorization: 'Bearer ' + token };
      const [c, docs, cl] = await Promise.all([
        fetch(API + '/api/cases/' + caseId, { headers: h }).then(r => r.json()),
        fetch(API + '/api/documents/cases/' + caseId + '/documents', { headers: h }).then(r => r.json()).catch(() => ({ data: [] })),
        fetch(API + '/api/clients', { headers: h }).then(r => r.json()).catch(() => ({ data: [] })),
      ]);
      if (!c.success) throw new Error(c.error);
      setCaseData({ ...c.data, documents: docs.data || [], allClients: cl.data || [] });
      
      if (c.data.deadline) {
        setDeadlineDate(new Date(c.data.deadline).toISOString().split('T')[0]);
        setDeadlineNote(c.data.deadlineNote || '');
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const runAiAnalysis = async () => {
    setAiLoading(true);
    setAiAnalysis('');
    setAiModal(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(API + '/api/ai/analyze-case/' + caseId, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Ошибка AI');
      setAiAnalysis(json.data);
    } catch (err: any) { setAiAnalysis('❌ ' + err.message); }
    finally { setAiLoading(false); }
  };

  const generateDocument = async () => {
    setGenLoading(true);
    setGenResult('');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(API + '/api/ai/generate-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ caseId, documentType: genType }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Ошибка генерации');
      setGenResult(json.data);
    } catch (err: any) { setGenResult('❌ ' + err.message); }
    finally { setGenLoading(false); }
  };

  const saveDeadline = async () => {
    setSavingDeadline(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(API + '/api/cases/' + caseId, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ 
          deadline: deadlineDate ? new Date(deadlineDate).toISOString() : null, 
          deadlineNote: deadlineNote || null
        }),
      });
      if (!res.ok) {
        const j = await res.json();
        throw new Error(j.error || 'Ошибка сохранения');
      }
      await loadCase();
      alert('✅ Дедлайн сохранён! Система будет напоминать о нём в колокольчике.');
    } catch (err: any) {
      alert('Ошибка: ' + err.message);
    } finally {
      setSavingDeadline(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const initials = (n: string) => n?.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '??';

  if (loading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#090d18', color: '#f0f1f8' }}>Загрузка...</div>;
  if (!caseData) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#090d18', color: '#f0f1f8' }}>Дело не найдено</div>;

  const client = caseData.allClients?.find((c: any) => c.id === caseData.clientId);
  const btnPrimary: React.CSSProperties = { padding: '10px 18px', borderRadius: 8, border: 'none', background: 'linear-gradient(to right,#7c70ff,#5945d5)', color: 'white', fontWeight: 600, cursor: 'pointer', fontSize: 14, display: 'inline-flex', alignItems: 'center', gap: 6 };
  const btnSecondary: React.CSSProperties = { padding: '10px 18px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.12)', background: 'transparent', color: '#c7cad8', cursor: 'pointer', fontSize: 14, display: 'inline-flex', alignItems: 'center', gap: 6 };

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
          <div className="breadcrumbs">
            <Link href="/cases" style={{ color: '#858ba0', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}><ArrowLeft size={14} /> Дела</Link>
            <ChevronDown size={12} style={{ transform: 'rotate(-90deg)', color: '#858ba0' }} />
            <strong>{caseData.title}</strong>
          </div>
          <GlobalSearch />
          <div className="topbar-actions">
            <button onClick={runAiAnalysis} disabled={aiLoading} style={{ ...btnPrimary, opacity: aiLoading ? 0.6 : 1 }}>
              {aiLoading ? <Loader2 size={14} className="animate-spin" /> : <Bot size={14} />}
              {aiLoading ? 'Анализ...' : 'AI-анализ'}
            </button>
            <button onClick={() => setGenModal(true)} style={btnSecondary}>
              <FileDown size={14} /> Сгенерировать документ
            </button>
            <button className="icon-button notification-button"><Bell size={17} /><span></span></button>
          </div>
        </header>

        <div className="dashboard-content" style={{ maxWidth: 900 }}>
          <div className="welcome-row">
            <div>
              <div className="date-label">ДЕЛО</div>
              <h1>{caseData.title} <span>✦</span></h1>
              <p>{caseData.description || 'Описание не указано'}</p>
            </div>
          </div>

          <div style={{ padding: 24, borderRadius: 12, background: 'rgba(17,21,35,0.88)', border: '1px solid rgba(255,255,255,0.075)', marginBottom: 20 }}>
            <h2 style={{ margin: '0 0 16px', fontSize: 16, color: '#f0f1f8' }}>Информация</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
              <div>
                <div style={{ fontSize: 11, color: '#81889c', textTransform: 'uppercase', marginBottom: 4 }}>Клиент</div>
                <div style={{ fontSize: 14, color: '#e0e2ec' }}>{client?.name || '—'}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#81889c', textTransform: 'uppercase', marginBottom: 4 }}>Статус</div>
                <div style={{ fontSize: 14, color: '#e0e2ec', textTransform: 'capitalize' }}>{caseData.status || 'new'}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#81889c', textTransform: 'uppercase', marginBottom: 4 }}>Создано</div>
                <div style={{ fontSize: 14, color: '#e0e2ec' }}>{new Date(caseData.createdAt).toLocaleDateString('ru-RU')}</div>
              </div>
            </div>
          </div>

          {/* УМНЫЙ ДЕДЛАЙН */}
          <div style={{ padding: 24, borderRadius: 12, background: 'rgba(17,21,35,0.88)', border: '1px solid rgba(255,255,255,0.075)', marginBottom: 20 }}>
            <h2 style={{ margin: '0 0 8px', fontSize: 16, color: '#f0f1f8', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Clock size={16} style={{ color: '#f59e0b' }} /> Умный дедлайн
            </h2>
            <p style={{ fontSize: 13, color: '#858ba0', marginBottom: 16 }}>
              Укажите дату следующего процессуального действия. Система автоматически напомнит вам в колокольчике 🔔 за 7 дней и в день дедлайна.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: 12, alignItems: 'end' }}>
              <div>
                <label style={{ fontSize: 11, color: '#81889c', textTransform: 'uppercase', marginBottom: 4, display: 'block' }}>Дата</label>
                <input 
                  type="date" 
                  value={deadlineDate} 
                  onChange={(e) => setDeadlineDate(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: '#e8eaf2', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, color: '#81889c', textTransform: 'uppercase', marginBottom: 4, display: 'block' }}>Описание действия</label>
                <input 
                  type="text" 
                  value={deadlineNote} 
                  onChange={(e) => setDeadlineNote(e.target.value)}
                  placeholder="Например: Подача апелляции, заседание суда..."
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: '#e8eaf2', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                />
              </div>
              <button 
                onClick={saveDeadline} 
                disabled={savingDeadline}
                style={{ padding: '10px 18px', borderRadius: 8, border: 'none', background: 'linear-gradient(to right,#f59e0b,#d97706)', color: 'white', fontWeight: 600, cursor: 'pointer', fontSize: 14, opacity: savingDeadline ? 0.6 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
              >
                {savingDeadline ? <Loader2 size={14} className="animate-spin" /> : <Calendar size={14} />}
                {savingDeadline ? '...' : 'Сохранить'}
              </button>
            </div>
          </div>

          <div style={{ padding: 24, borderRadius: 12, background: 'rgba(17,21,35,0.88)', border: '1px solid rgba(255,255,255,0.075)' }}>
            <h2 style={{ margin: '0 0 16px', fontSize: 16, color: '#f0f1f8' }}>Документы ({(caseData.documents || []).length})</h2>
            {(caseData.documents || []).length === 0 ? (
              <div style={{ color: '#858ba0', fontSize: 13 }}>Документы не загружены</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {(caseData.documents || []).map((d: any) => (
                  <div key={d.id} style={{ padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <FileText size={16} style={{ color: '#7c70ff' }} />
                      <span style={{ fontSize: 13, color: '#e0e2ec' }}>{d.name}</span>
                    </div>
                    <a href={API + '/uploads/' + d.storagePath?.replace('/uploads/', '')} download style={{ color: '#7c70ff', fontSize: 12, textDecoration: 'none' }}>Скачать</a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Модалка AI-анализа */}
      {aiModal && (
        <div onClick={() => setAiModal(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(5,8,15,0.75)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: 720, maxHeight: '80vh', display: 'flex', flexDirection: 'column', borderRadius: 16, background: '#111523', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 24px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: 'linear-gradient(145deg,#7c70ff,#5945d5)', display: 'grid', placeItems: 'center' }}><Bot size={20} style={{ color: 'white' }} /></div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 600, color: '#f0f1f8' }}>AI-анализ дела</div>
                  <div style={{ fontSize: 11, color: '#858ba0' }}>{caseData.title}</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button onClick={() => copyToClipboard(aiAnalysis)} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#858ba0', cursor: 'pointer', padding: '6px 10px', borderRadius: 8 }} title="Копировать">
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                </button>
                <button onClick={() => setAiModal(false)} style={{ background: 'none', border: 'none', color: '#858ba0', cursor: 'pointer', padding: 6 }}>✕</button>
              </div>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: 24, whiteSpace: 'pre-wrap', fontSize: 14, lineHeight: 1.6, color: '#e0e2ec' }}>
              {aiLoading ? <div style={{ textAlign: 'center', padding: 40, color: '#858ba0' }}><Loader2 size={24} className="animate-spin" style={{ marginBottom: 12 }} /><div>AI анализирует дело...</div></div> : aiAnalysis}
            </div>
          </div>
        </div>
      )}

      {/* Модалка генерации документов */}
      {genModal && (
        <div onClick={() => { setGenModal(false); setGenResult(''); }} style={{ position: 'fixed', inset: 0, background: 'rgba(5,8,15,0.75)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: 720, maxHeight: '80vh', display: 'flex', flexDirection: 'column', borderRadius: 16, background: '#111523', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 24px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ fontSize: 16, fontWeight: 600, color: '#f0f1f8' }}>Генерация документа</div>
              <button onClick={() => { setGenModal(false); setGenResult(''); }} style={{ background: 'none', border: 'none', color: '#858ba0', cursor: 'pointer' }}>✕</button>
            </div>
            {!genResult ? (
              <div style={{ padding: 24 }}>
                <div style={{ fontSize: 13, color: '#858ba0', marginBottom: 16 }}>Выберите тип документа для генерации:</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
                  {[
                    { id: 'claim', label: 'Исковое заявление', icon: '⚖️' },
                    { id: 'pretrial', label: 'Досудебная претензия', icon: '📄' },
                    { id: 'complaint', label: 'Жалоба', icon: '📝' },
                  ].map((t) => (
                    <button key={t.id} onClick={() => setGenType(t.id)} style={{ padding: 16, borderRadius: 10, border: genType === t.id ? '2px solid #7c70ff' : '1px solid rgba(255,255,255,0.1)', background: genType === t.id ? 'rgba(124,112,255,0.1)' : 'rgba(255,255,255,0.03)', color: '#e0e2ec', cursor: 'pointer', textAlign: 'center' }}>
                      <div style={{ fontSize: 24, marginBottom: 6 }}>{t.icon}</div>
                      <div style={{ fontSize: 12 }}>{t.label}</div>
                    </button>
                  ))}
                </div>
                <button onClick={generateDocument} disabled={genLoading} style={{ ...btnPrimary, width: '100%', justifyContent: 'center', opacity: genLoading ? 0.6 : 1 }}>
                  {genLoading ? <><Loader2 size={14} className="animate-spin" /> Генерация...</> : <><FileDown size={14} /> Сгенерировать</>}
                </button>
              </div>
            ) : (
              <div style={{ flex: 1, overflowY: 'auto', padding: 24, whiteSpace: 'pre-wrap', fontSize: 14, lineHeight: 1.6, color: '#e0e2ec' }}>
                {genResult}
                <div style={{ marginTop: 16, display: 'flex', gap: 10 }}>
                  <button onClick={() => copyToClipboard(genResult)} style={btnSecondary}>{copied ? '✓ Скопировано' : 'Копировать'}</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
