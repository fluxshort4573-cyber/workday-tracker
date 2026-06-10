import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../api';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

export default function Settings() {
  const { theme, setTheme } = useTheme();
  const { setUser } = useAuth();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    monthlySalary: 0,
    workDaysPerMonth: 22,
    notifications: {
      workdayReminder: true,
      salaryAlert: true,
      reminderTime: '09:00'
    }
  });
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getSettings()
      .then(data => {
        setForm({
          name: data.name || '',
          phone: data.phone || '',
          monthlySalary: data.monthlySalary || 0,
          workDaysPerMonth: data.workDaysPerMonth || 22,
          notifications: data.notifications || {
            workdayReminder: true,
            salaryAlert: true,
            reminderTime: '09:00'
          }
        });
        if (data.theme) setTheme(data.theme);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    const updated = await api.updateSettings({ ...form, theme });
    setUser(prev => ({ ...prev, name: updated.name }));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  if (loading) return <div className="loading-screen">Yükleniyor...</div>;

  return (
    <div>
      <div className="page-header">
        <h1>Ayarlar</h1>
        <p>Profil, bildirim ve tema ayarlarınızı yönetin</p>
      </div>

      <form onSubmit={handleSave}>
        <div className="grid-2">
          <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h3 style={{ marginBottom: 16 }}>Profil Yönetimi</h3>
            <div className="form-group">
              <label>Ad Soyad</label>
              <input
                type="text"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Telefon</label>
              <input
                type="tel"
                value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
                placeholder="+90 5XX XXX XX XX"
              />
            </div>
            <div className="form-group">
              <label>Aylık Maaş (₺)</label>
              <input
                type="number"
                value={form.monthlySalary}
                onChange={e => setForm({ ...form, monthlySalary: Number(e.target.value) })}
                min={0}
              />
            </div>
            <div className="form-group">
              <label>Aylık Çalışma Günü</label>
              <input
                type="number"
                value={form.workDaysPerMonth}
                onChange={e => setForm({ ...form, workDaysPerMonth: Number(e.target.value) })}
                min={1}
              />
            </div>
          </motion.div>

          <motion.div
            className="card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <h3 style={{ marginBottom: 16 }}>Bildirim Ayarları</h3>
            <label className="toggle-row">
              <span>Çalışma günü hatırlatması</span>
              <input
                type="checkbox"
                checked={form.notifications.workdayReminder}
                onChange={e => setForm({
                  ...form,
                  notifications: { ...form.notifications, workdayReminder: e.target.checked }
                })}
              />
            </label>
            <label className="toggle-row">
              <span>Maaş hesaplama uyarısı</span>
              <input
                type="checkbox"
                checked={form.notifications.salaryAlert}
                onChange={e => setForm({
                  ...form,
                  notifications: { ...form.notifications, salaryAlert: e.target.checked }
                })}
              />
            </label>
            <div className="form-group" style={{ marginTop: 16 }}>
              <label>Hatırlatma Saati</label>
              <input
                type="time"
                value={form.notifications.reminderTime}
                onChange={e => setForm({
                  ...form,
                  notifications: { ...form.notifications, reminderTime: e.target.value }
                })}
              />
            </div>

            <h3 style={{ margin: '24px 0 16px' }}>Tema Özelleştirme</h3>
            <div className="theme-toggle">
              <button
                type="button"
                className={`theme-btn ${theme === 'light' ? 'active' : ''}`}
                onClick={() => setTheme('light')}
              >
                ☀️ Açık Mod
              </button>
              <button
                type="button"
                className={`theme-btn ${theme === 'dark' ? 'active' : ''}`}
                onClick={() => setTheme('dark')}
              >
                🌙 Koyu Mod
              </button>
            </div>
          </motion.div>
        </div>

        <div style={{ marginTop: 24 }}>
          <button type="submit" className="btn btn-primary" style={{ padding: '12px 32px' }}>
            Ayarları Kaydet
          </button>
          {saved && <span className="alert alert-success" style={{ display: 'inline-block', marginLeft: 16 }}>Kaydedildi!</span>}
        </div>
      </form>

      <style>{`
        .toggle-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 0;
          border-bottom: 1px solid var(--border);
          cursor: pointer;
        }
        .toggle-row input { width: 20px; height: 20px; cursor: pointer; }
        .theme-toggle { display: flex; gap: 12px; }
        .theme-btn {
          flex: 1;
          padding: 16px;
          border: 2px solid var(--border);
          border-radius: 12px;
          background: var(--secondary);
          cursor: pointer;
          font-weight: 600;
          transition: all 0.2s;
        }
        .theme-btn.active {
          border-color: var(--primary);
          background: rgba(0, 123, 255, 0.1);
          color: var(--primary);
        }
      `}</style>
    </div>
  );
}
