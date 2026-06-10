import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../api';

const STATUS_LABELS = { worked: 'Çalışıldı', missed: 'Kaçırıldı', holiday: 'Tatil' };
const REASON_LABELS = { sick: 'Hastalık', vacation: 'İzin', personal: 'Kişisel', other: 'Diğer' };

export default function History() {
  const [days, setDays] = useState([]);
  const [filter, setFilter] = useState('all');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getWorkDays()
      .then(setDays)
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? days : days.filter(d => d.status === filter);

  if (loading) return <div className="loading-screen">Yükleniyor...</div>;

  return (
    <div>
      <div className="page-header">
        <h1>Geçmiş Takibi</h1>
        <p>Geçmiş çalışma ve kaçırma günlerinizin listesi</p>
      </div>

      <motion.div className="card" style={{ marginBottom: 24 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h3 style={{ marginBottom: 12 }}>Hatırlatma Notları</h3>
        <textarea
          rows={3}
          value={note}
          onChange={e => setNote(e.target.value)}
          placeholder="Kişisel hatırlatmalarınızı buraya yazın..."
          style={{ width: '100%', padding: 12, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--card-bg)', color: 'var(--text)' }}
        />
      </motion.div>

      <div style={{ marginBottom: 16, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {[
          { value: 'all', label: 'Tümü' },
          { value: 'worked', label: 'Çalışılan' },
          { value: 'missed', label: 'Kaçırılan' },
          { value: 'holiday', label: 'Tatil' }
        ].map(f => (
          <button
            key={f.value}
            className={`btn ${filter === f.value ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setFilter(f.value)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <motion.div className="card table-wrap" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <table>
          <thead>
            <tr>
              <th>Tarih</th>
              <th>Durum</th>
              <th>Neden</th>
              <th>Not</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Kayıt bulunamadı</td></tr>
            ) : filtered.map(day => (
              <tr key={day._id}>
                <td>{new Date(day.date).toLocaleDateString('tr-TR')}</td>
                <td>
                  <span className={`badge badge-${day.status}`}>
                    {STATUS_LABELS[day.status]}
                  </span>
                </td>
                <td>{day.missedReason ? REASON_LABELS[day.missedReason] : '-'}</td>
                <td>{day.note || '-'}</td>
                <td>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={async () => {
                      await api.deleteWorkDay(day._id);
                      setDays(days.filter(d => d._id !== day._id));
                    }}
                  >
                    Sil
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </motion.div>
    </div>
  );
}
