'use client';

import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const COLORS = ['#7c70ff', '#5945d5', '#f59e0b', '#ef4444', '#10b981', '#6366f1'];

interface DashboardChartsProps {
  casesByStatus: Array<{ name: string; value: number }>;
  casesByMonth: Array<{ name: string; count: number }>;
  lawyersWorkload: Array<{ name: string; count: number }>;
}

export default function DashboardCharts({ casesByStatus, casesByMonth, lawyersWorkload }: DashboardChartsProps) {
  const cardStyle: React.CSSProperties = {
    padding: 16,
    borderRadius: 10,
    background: 'rgba(17,21,35,0.88)',
    border: '1px solid rgba(255,255,255,0.075)',
  };

  const titleStyle: React.CSSProperties = {
    margin: '0 0 12px',
    fontSize: 13,
    color: '#f0f1f8',
    fontWeight: 600,
  };

  const emptyStyle: React.CSSProperties = {
    color: '#858ba0',
    fontSize: 12,
    textAlign: 'center',
    padding: 30,
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
      {/* Круговая диаграмма: дела по статусам */}
      <div style={cardStyle}>
        <h3 style={titleStyle}>📊 Дела по статусам</h3>
        {casesByStatus.length === 0 ? (
          <div style={emptyStyle}>Нет данных</div>
        ) : (
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={casesByStatus} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={false} fontSize={10}>
                {casesByStatus.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#111523', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 6, fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Линейный график: динамика дел по месяцам */}
      <div style={cardStyle}>
        <h3 style={titleStyle}>📈 Динамика (6 мес.)</h3>
        {casesByMonth.length === 0 ? (
          <div style={emptyStyle}>Нет данных</div>
        ) : (
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={casesByMonth}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="name" stroke="#858ba0" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis stroke="#858ba0" fontSize={10} tickLine={false} axisLine={false} width={25} />
              <Tooltip contentStyle={{ background: '#111523', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 6, fontSize: 11 }} />
              <Line type="monotone" dataKey="count" stroke="#7c70ff" strokeWidth={2} dot={{ fill: '#7c70ff', r: 3 }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Столбчатая диаграмма: загрузка юристов */}
      <div style={cardStyle}>
        <h3 style={titleStyle}>👥 Загрузка юристов</h3>
        {lawyersWorkload.length === 0 ? (
          <div style={emptyStyle}>Нет данных</div>
        ) : (
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={lawyersWorkload}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="name" stroke="#858ba0" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis stroke="#858ba0" fontSize={10} tickLine={false} axisLine={false} width={25} />
              <Tooltip contentStyle={{ background: '#111523', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 6, fontSize: 11 }} />
              <Bar dataKey="count" fill="#7c70ff" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
