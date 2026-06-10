import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { api } from '../api';
import StatCard from '../components/StatCard';

const formatMoney = (n) =>
  new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(n || 0);

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [charts, setCharts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getSummary(), api.getCharts()])
      .then(([s, c]) => {
        setSummary(s);
        setCharts(c);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen">Yükleniyor...</div>;

  return (
    <div>
      <div className="page-header">
        <h1>Ana Sayfa</h1>
        <p>Bu ayın genel istatistikleriniz</p>
      </div>

      <div className="grid-4" style={{ marginBottom: 24 }}>
        <StatCard label="Toplam Çalışma Günleri" value={summary?.workedDays || 0} delay={0} />
        <StatCard label="Kaçırılan Günler" value={summary?.missedDays || 0} delay={0.1} />
        <StatCard
          label="Beklenen Toplam Maaş"
          value={formatMoney(summary?.expectedSalary)}
          accent
          delay={0.2}
        />
        <StatCard
          label="Günlük Maaş"
          value={formatMoney(summary?.dailySalary)}
          delay={0.3}
        />
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        <StatCard label="Toplam Harcama" value={formatMoney(summary?.totalExpenses)} delay={0.4} />
        <StatCard label="Toplam Birikim" value={formatMoney(summary?.totalSavings)} accent delay={0.5} />
      </div>

      <motion.div
        className="card"
        style={{ marginBottom: 24 }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <h3 style={{ marginBottom: 16 }}>Aylık Performans</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={charts}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="label" stroke="var(--text-muted)" />
            <YAxis stroke="var(--text-muted)" />
            <Tooltip
              contentStyle={{
                background: 'var(--card-bg)',
                border: '1px solid var(--border)',
                borderRadius: 8
              }}
            />
            <Legend />
            <Bar dataKey="workedDays" name="Çalışılan Gün" fill="#007BFF" radius={[4, 4, 0, 0]} />
            <Bar dataKey="expenses" name="Harcama" fill="#dc3545" radius={[4, 4, 0, 0]} />
            <Bar dataKey="savings" name="Birikim" fill="#FFA500" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>

      <Link to="/workdays" className="btn btn-accent" style={{ fontSize: 16, padding: '14px 28px' }}>
        + Hızlı Gün Girişi
      </Link>
    </div>
  );
}
