'use client';

import { useEffect, useRef, useState } from 'react';
import { Search, X, Loader2 } from 'lucide-react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://${process.env.NEXT_PUBLIC_API_URL?.replace('http://', '').replace('https://', '') || 'localhost:3001'}'

export default function GlobalSearch() {
  const [q, setQ] = useState('');
  const [res, setRes] = useState<any>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (q.trim().length < 2) { setRes(null); setOpen(false); return; }
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        const r = await fetch(API + '/api/search?query=' + encodeURIComponent(q.trim()), {
          headers: { Authorization: 'Bearer ' + token },
        });
        const j = await r.json();
        setRes(j.data || { cases: [], clients: [], documents: [], total: 0 });
        setOpen(true);
      } catch (e) {
        console.error('Ошибка поиска:', e);
      } finally {
        setLoading(false);
      }
    }, 350);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const item: React.CSSProperties = { display: 'block', padding: '8px 12px', borderRadius: 6, background: 'rgba(255,255,255,0.03)', marginBottom: 4, textDecoration: 'none', color: '#e0e2ec', fontSize: 13 };
  const group: React.CSSProperties = { fontSize: 11, color: '#81889c', textTransform: 'uppercase', marginBottom: 8, marginTop: 8 };

  return (
    <div ref={boxRef} style={{ position: 'relative', flex: 1, maxWidth: 420, marginRight: 12 }}>
      <Search size={16} style={{ position: 'absolute', left: 12, top: 18, transform: 'translateY(-50%)', color: '#858ba0', pointerEvents: 'none' }} />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => { if (res) setOpen(true); }}
        placeholder="Поиск дел, клиентов, документов..."
        style={{ width: '100%', padding: '10px 36px 10px 38px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: '#e8eaf2', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
      />
      {loading && <Loader2 size={14} className="animate-spin" style={{ position: 'absolute', right: 12, top: 11, color: '#858ba0' }} />}
      {!loading && q && (
        <button onClick={() => { setQ(''); setRes(null); setOpen(false); }} style={{ position: 'absolute', right: 10, top: 9, background: 'none', border: 'none', color: '#858ba0', cursor: 'pointer' }}>
          <X size={14} />
        </button>
      )}

      {open && res && (
        <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 8, background: '#111523', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, padding: 12, zIndex: 1500, boxShadow: '0 10px 40px rgba(0,0,0,0.5)', maxHeight: 460, overflowY: 'auto' }}>
          {res.total === 0 ? (
            <div style={{ padding: 20, textAlign: 'center', color: '#858ba0', fontSize: 13 }}>Ничего не найдено</div>
          ) : (
            <>
              {res.cases?.length > 0 && (
                <div>
                  <div style={group}>⚖️ Дела ({res.cases.length})</div>
                  {res.cases.map((c: any) => (
                    <a key={c.id} href={'/cases/' + c.id} style={item}>
                      <div style={{ fontWeight: 500 }}>{c.title}</div>
                      {c.client && <div style={{ fontSize: 11, color: '#858ba0', marginTop: 2 }}>{c.client.name}</div>}
                    </a>
                  ))}
                </div>
              )}
              {res.clients?.length > 0 && (
                <div>
                  <div style={group}>👥 Клиенты ({res.clients.length})</div>
                  {res.clients.map((c: any) => (
                    <a key={c.id} href="/clients" style={item}>
                      <div style={{ fontWeight: 500 }}>{c.name}</div>
                      <div style={{ fontSize: 11, color: '#858ba0', marginTop: 2 }}>{c.email || c.phone || '—'}</div>
                    </a>
                  ))}
                </div>
              )}
              {res.documents?.length > 0 && (
                <div>
                  <div style={group}>📄 Документы ({res.documents.length})</div>
                  {res.documents.map((d: any) => (
                    <a key={d.id} href="/documents" style={item}>
                      <div style={{ fontWeight: 500 }}>{d.name}</div>
                      {d.case && <div style={{ fontSize: 11, color: '#858ba0', marginTop: 2 }}>{d.case.title}</div>}
                    </a>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
