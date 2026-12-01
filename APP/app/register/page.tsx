'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Scale, Mail, Lock, User, Eye, EyeOff, ArrowRight } from 'lucide-react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://${process.env.NEXT_PUBLIC_API_URL?.replace('http://', '').replace('https://', '') || 'localhost:3001'}'

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', role: 'lawyer' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) { setError('Пароли не совпадают'); return; }
    if (form.password.length < 6) { setError('Пароль должен быть не менее 6 символов'); return; }
    setLoading(true);
    try {
      const res = await fetch(API + '/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify({ name: form.name, email: form.email, password: form.password, role: form.role }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Ошибка регистрации');
      setSuccess(true);
      setTimeout(() => { window.location.href = '/login'; }, 2000);
    } catch (err: any) { setError(err.message); }
    finally { setLoading(false); }
  };

  const inputStyle: React.CSSProperties = { width: '100%', padding: '12px 14px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: '#e8eaf2', fontSize: 14, outline: 'none', boxSizing: 'border-box' };
  const labelStyle: React.CSSProperties = { display: 'block', fontSize: 13, color: '#c7cad8', marginBottom: 6, marginTop: 14 };

  return (
    <div style={{ minHeight: '100vh', background: '#090d18', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 440 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(145deg,#7c70ff,#5945d5)', display: 'grid', placeItems: 'center' }}>
              <Scale size={22} style={{ color: 'white' }} />
            </div>
            <span style={{ fontSize: 22, fontWeight: 700, color: '#f0f1f8' }}>legal<span style={{ color: '#858ba0' }}>flow</span></span>
          </div>
          <h1 style={{ margin: 0, fontSize: 24, color: '#f0f1f8' }}>Создать аккаунт</h1>
          <p style={{ margin: '8px 0 0', fontSize: 14, color: '#858ba0' }}>Присоединяйтесь к LegalFlow CRM</p>
        </div>

        <div style={{ padding: 28, borderRadius: 16, background: 'rgba(17,21,35,0.88)', border: '1px solid rgba(255,255,255,0.075)' }}>
          {success && (
            <div style={{ padding: 12, borderRadius: 8, background: 'rgba(53,183,125,0.1)', border: '1px solid rgba(53,183,125,0.3)', color: '#69d1a1', marginBottom: 16, textAlign: 'center' }}>
              ✅ Регистрация успешна! Переход на страницу входа...
            </div>
          )}
          {error && (
            <div style={{ padding: 12, borderRadius: 8, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#fca5a5', marginBottom: 16 }}>
              {error}
            </div>
          )}

          <form onSubmit={submit}>
            <label style={labelStyle}>Имя и фамилия</label>
            <div style={{ position: 'relative' }}>
              <User size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#858ba0' }} />
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="Иванов Иван" style={{ ...inputStyle, paddingLeft: 38 }} />
            </div>

            <label style={labelStyle}>Email</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#858ba0' }} />
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required placeholder="ivan@lawfirm.ru" style={{ ...inputStyle, paddingLeft: 38 }} />
            </div>

            <label style={labelStyle}>Роль</label>
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} style={inputStyle}>
              <option value="lawyer">Юрист</option>
              <option value="admin">Администратор</option>
            </select>

            <label style={labelStyle}>Пароль</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#858ba0' }} />
              <input type={showPassword ? 'text' : 'password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required placeholder="Минимум 6 символов" style={{ ...inputStyle, paddingLeft: 38, paddingRight: 40 }} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#858ba0', cursor: 'pointer' }}>
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <label style={labelStyle}>Подтвердите пароль</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#858ba0' }} />
              <input type="password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} required placeholder="Повторите пароль" style={{ ...inputStyle, paddingLeft: 38 }} />
            </div>

            <button type="submit" disabled={loading || success} style={{ width: '100%', marginTop: 24, padding: '12px 18px', borderRadius: 10, border: 'none', background: 'linear-gradient(to right,#7c70ff,#5945d5)', color: 'white', fontWeight: 600, cursor: 'pointer', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: loading || success ? 0.6 : 1 }}>
              {loading ? 'Регистрация...' : <><>Зарегистрироваться</><ArrowRight size={16} /></>}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: '#858ba0' }}>
            Уже есть аккаунт? <Link href="/login" style={{ color: '#7c70ff', textDecoration: 'none', fontWeight: 600 }}>Войти</Link>
          </div>
        </div>
      </div>
    </div>
  );
}