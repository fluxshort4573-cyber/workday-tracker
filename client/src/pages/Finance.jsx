import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { api } from '../api';

const formatMoney = (n) =>
  new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(n || 0);

const CATEGORIES = {
  expense: ['yemek', 'ulaşım', 'fatura', 'eğlence', 'diğer'],
  saving: ['banka', 'yatırım', 'acil fon', 'diğer']
};

export default function Finance() {
  const [items, setItems] = useState([]);
  const [charts, setCharts] = useState([]);
  const [form, setForm] = useState({
    type: 'expense',
    amount: '',
    category: 'diğer',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });
  const [tab, setTab] = useState('all');
  const [message, setMessage] = useState('');

  const load = async () => {
    const [finance, chartData] = await Promise.all([
      api.getFinance(),
      api.getCharts()
    ]);
    setItems(finance);
    setCharts(chartData);
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.addFinance({ ...form, amount: Number(form.amount) });
      setMessage('Kayıt eklendi!');
      setForm({ ...form, amount: '', description: '' });
      await load();
    } catch (err) {
      setMessage(err.message);
    }
  };

  const filtered = tab === 'all' ? items : items.filter(i => i.type === tab);
  const totalExpenses = items.filter(i => i.type === 'expense').reduce((s, i) => s + i.amount, 0);
  const totalSavings = items.filter(i => i.type === 'saving').reduce((s, i) => s + i.amount, 0);

  return (
    <div>
      <div className="page-header">
        <h1>Birikim & Harcama Takibi</h1>
        <p>Birikim ve harcama bilgilerinizi kaydedin ve karşılaştırın</p>
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--danger)' }}>{formatMoney(totalExpenses)}</div>
          <div className="stat-label">Toplam Harcama</div>
        </div>
        <div className="card stat-card accent">
          <div className="stat-value">{formatMoney(totalSavings)}</div>
          <div className="stat-label">Toplam Birikim</div>
        </div>
      </div>

      <div className="grid-2">
        <motion.div className="card" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h3 style={{ marginBottom: 16 }}>Yeni Kayıt</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Tür</label>
              <select
                value={form.type}
                onChange={e => setForm({ ...form, type: e.target.value, category: 'diğer' })}
              >
                <option value="expense">Harcama</option>
                <option value="saving">Birikim</option>
              </select>
            </div>
            <div className="form-group">
              <label>Tutar (₺)</label>
              <input
                type="number"
                value={form.amount}
                onChange={e => setForm({ ...form, amount: e.target.value })}
                required
                min={0}
                step={0.01}
              />
            </div>
            <div className="form-group">
              <label>Kategori</label>
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES[form.type].map(c => (
                  <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Tarih</label>
              <input
                type="date"
                value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Açıklama</label>
              <input
                type="text"
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="İsteğe bağlı"
              />
            </div>
            {message && <div className="alert alert-success">{message}</div>}
            <button type="submit" className="btn btn-primary">Kaydet</button>
          </form>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <div className="card" style={{ marginBottom: 16 }}>
            <h3 style={{ marginBottom: 16 }}>Aylık Karşılaştırma</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={charts}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="label" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} />
                <Tooltip />
                <Legend />
                <Bar dataKey="expenses" name="Harcama" fill="#dc3545" radius={[4, 4, 0, 0]} />
                <Bar dataKey="savings" name="Birikim" fill="#FFA500" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              {[
                { value: 'all', label: 'Tümü' },
                { value: 'expense', label: 'Harcama' },
                { value: 'saving', label: 'Birikim' }
              ].map(t => (
                <button
                  key={t.value}
                  className={`btn btn-sm ${tab === t.value ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setTab(t.value)}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Tarih</th>
                    <th>Tür</th>
                    <th>Tutar</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.slice(0, 10).map(item => (
                    <tr key={item._id}>
                      <td>{new Date(item.date).toLocaleDateString('tr-TR')}</td>
                      <td>{item.type === 'expense' ? 'Harcama' : 'Birikim'}</td>
                      <td>{formatMoney(item.amount)}</td>
                      <td>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={async () => {
                            await api.deleteFinance(item._id);
                            await load();
                          }}
                        >
                          Sil
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
