import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { api } from '../api';

const formatMoney = (n) =>
  new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(n || 0);

const toInput = (d) => d.toISOString().split('T')[0];

export default function Reports() {
  const now = new Date();
  const [start, setStart] = useState(toInput(new Date(now.getFullYear(), now.getMonth(), 1)));
  const [end, setEnd] = useState(toInput(now));
  const [data, setData] = useState(null);
  const [charts, setCharts] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadReport = async () => {
    setLoading(true);
    try {
      const [report, chartData] = await Promise.all([
        api.getReports(start, end),
        api.getCharts()
      ]);
      setData(report);
      setCharts(chartData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadReport(); }, []);

  const workedCount = data?.workDays?.filter(d => d.status === 'worked').length || 0;
  const missedCount = data?.workDays?.filter(d => d.status === 'missed').length || 0;
  const totalExpenses = data?.expenses?.reduce((s, e) => s + e.amount, 0) || 0;
  const totalSavings = data?.savings?.reduce((s, e) => s + e.amount, 0) || 0;

  return (
    <div>
      <div className="page-header">
        <h1>Raporlar</h1>
        <p>Aylık performans grafikleri ve özel tarih aralığı raporları</p>
      </div>

      <motion.div className="card" style={{ marginBottom: 24 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h3 style={{ marginBottom: 16 }}>Özel Tarih Seçimi</h3>
        <div className="grid-3" style={{ alignItems: 'end' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Başlangıç</label>
            <input type="date" value={start} onChange={e => setStart(e.target.value)} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Bitiş</label>
            <input type="date" value={end} onChange={e => setEnd(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={loadReport} disabled={loading}>
            {loading ? 'Yükleniyor...' : 'Raporu Getir'}
          </button>
        </div>
      </motion.div>

      <div className="grid-4" style={{ marginBottom: 24 }}>
        <div className="card stat-card">
          <div className="stat-value">{workedCount}</div>
          <div className="stat-label">Çalışılan Gün</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value">{missedCount}</div>
          <div className="stat-label">Kaçırılan Gün</div>
        </div>
        <div className="card stat-card accent">
          <div className="stat-value">{formatMoney(totalExpenses)}</div>
          <div className="stat-label">Toplam Harcama</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value">{formatMoney(totalSavings)}</div>
          <div className="stat-label">Toplam Birikim</div>
        </div>
      </div>

      <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h3 style={{ marginBottom: 16 }}>6 Aylık Trend</h3>
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={charts}>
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
            <Line type="monotone" dataKey="workedDays" name="Çalışılan Gün" stroke="#007BFF" strokeWidth={2} />
            <Line type="monotone" dataKey="expenses" name="Harcama" stroke="#dc3545" strokeWidth={2} />
            <Line type="monotone" dataKey="savings" name="Birikim" stroke="#FFA500" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
}
