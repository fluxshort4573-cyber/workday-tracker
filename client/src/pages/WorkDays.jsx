import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../api';
import Calendar from '../components/Calendar';

const MISSED_REASONS = [
  { value: 'sick', label: 'Hastalık' },
  { value: 'vacation', label: 'İzin' },
  { value: 'personal', label: 'Kişisel' },
  { value: 'other', label: 'Diğer' }
];

export default function WorkDays() {
  const [markedDays, setMarkedDays] = useState({});
  const [selectedDate, setSelectedDate] = useState(null);
  const [form, setForm] = useState({ status: 'worked', missedReason: '', note: '' });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const loadDays = async () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString();
    const end = new Date(now.getFullYear(), now.getMonth() + 2, 0).toISOString();
    const days = await api.getWorkDays(start, end);
    const map = {};
    days.forEach(d => {
      const key = new Date(d.date).toISOString().split('T')[0];
      map[key] = d.status;
    });
    setMarkedDays(map);
  };

  useEffect(() => { loadDays(); }, []);

  const handleSelect = (date) => {
    setSelectedDate(date);
    setForm({ status: 'worked', missedReason: '', note: '' });
    setMessage('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!selectedDate) return;
    setLoading(true);
    setMessage('');
    try {
      await api.saveWorkDay({ date: selectedDate, ...form });
      setMessage('Kayıt başarıyla kaydedildi!');
      await loadDays();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Çalıştığım Günler</h1>
        <p>Takvim üzerinden çalışma günlerinizi kaydedin</p>
      </div>

      <div className="grid-2">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <Calendar
            markedDays={markedDays}
            selectedDate={selectedDate}
            onSelect={handleSelect}
          />
        </motion.div>

        <motion.div
          className="card"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h3 style={{ marginBottom: 16 }}>
            {selectedDate
              ? new Date(selectedDate).toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
              : 'Bir gün seçin'}
          </h3>

          {selectedDate && (
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>Durum</label>
                <select
                  value={form.status}
                  onChange={e => setForm({ ...form, status: e.target.value })}
                >
                  <option value="worked">Çalışıldı</option>
                  <option value="missed">Kaçırıldı</option>
                  <option value="holiday">Tatil</option>
                </select>
              </div>

              {form.status === 'missed' && (
                <div className="form-group">
                  <label>Kaçırma Nedeni</label>
                  <select
                    value={form.missedReason}
                    onChange={e => setForm({ ...form, missedReason: e.target.value })}
                    required
                  >
                    <option value="">Seçiniz</option>
                    {MISSED_REASONS.map(r => (
                      <option key={r.value} value={r.value}>{r.label}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="form-group">
                <label>Not</label>
                <textarea
                  rows={3}
                  value={form.note}
                  onChange={e => setForm({ ...form, note: e.target.value })}
                  placeholder="İsteğe bağlı not..."
                />
              </div>

              {message && (
                <div className={`alert ${message.includes('başarı') ? 'alert-success' : 'alert-error'}`}>
                  {message}
                </div>
              )}

              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Kaydediliyor...' : 'Kaydet'}
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </div>
  );
}
