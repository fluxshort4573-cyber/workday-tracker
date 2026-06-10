import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../api';

const formatMoney = (n) =>
  new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(n || 0);

export default function Salary() {
  const [settings, setSettings] = useState({ monthlySalary: 0, workDaysPerMonth: 22 });
  const [workedDays, setWorkedDays] = useState(0);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString();

    Promise.all([
      api.getSettings(),
      api.getWorkDays(start, end)
    ]).then(([s, days]) => {
      setSettings({ monthlySalary: s.monthlySalary || 0, workDaysPerMonth: s.workDaysPerMonth || 22 });
      setWorkedDays(days.filter(d => d.status === 'worked').length);
    });
  }, []);

  const dailySalary = settings.workDaysPerMonth > 0
    ? settings.monthlySalary / settings.workDaysPerMonth
    : 0;
  const earnedSalary = dailySalary * workedDays;
  const remainingDays = Math.max(0, settings.workDaysPerMonth - workedDays);
  const projectedTotal = dailySalary * settings.workDaysPerMonth;

  const handleSaveSettings = async () => {
    await api.updateSettings(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div>
      <div className="page-header">
        <h1>Maaş Hesaplama</h1>
        <p>Toplam maaş ve çalışılan gün sayısına göre kazancınızı hesaplayın</p>
      </div>

      <div className="grid-2">
        <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h3 style={{ marginBottom: 16 }}>Maaş Bilgileri</h3>
          <div className="form-group">
            <label>Aylık Toplam Maaş (₺)</label>
            <input
              type="number"
              value={settings.monthlySalary}
              onChange={e => setSettings({ ...settings, monthlySalary: Number(e.target.value) })}
              min={0}
            />
          </div>
          <div className="form-group">
            <label>Aylık Çalışma Günü Sayısı</label>
            <input
              type="number"
              value={settings.workDaysPerMonth}
              onChange={e => setSettings({ ...settings, workDaysPerMonth: Number(e.target.value) })}
              min={1}
            />
          </div>
          <button className="btn btn-primary" onClick={handleSaveSettings}>
            Ayarları Kaydet
          </button>
          {saved && <div className="alert alert-success" style={{ marginTop: 12 }}>Kaydedildi!</div>}
        </motion.div>

        <motion.div
          className="card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h3 style={{ marginBottom: 16 }}>Hesaplama Sonuçları</h3>
          <div className="salary-results">
            <div className="salary-row">
              <span>Günlük Maaş</span>
              <strong>{formatMoney(dailySalary)}</strong>
            </div>
            <div className="salary-row">
              <span>Bu Ay Çalışılan Gün</span>
              <strong>{workedDays}</strong>
            </div>
            <div className="salary-row highlight">
              <span>Kazanılan Maaş</span>
              <strong>{formatMoney(earnedSalary)}</strong>
            </div>
            <div className="salary-row">
              <span>Kalan Gün</span>
              <strong>{remainingDays}</strong>
            </div>
            <div className="salary-row">
              <span>Tahmini Aylık Toplam</span>
              <strong>{formatMoney(projectedTotal)}</strong>
            </div>
          </div>
        </motion.div>
      </div>

      <style>{`
        .salary-results { display: flex; flex-direction: column; gap: 12px; }
        .salary-row {
          display: flex;
          justify-content: space-between;
          padding: 12px 16px;
          background: var(--secondary);
          border-radius: 8px;
        }
        .salary-row.highlight {
          background: rgba(0, 123, 255, 0.1);
          border: 2px solid var(--primary);
        }
        .salary-row strong {
          font-family: var(--font-heading);
          color: var(--primary);
        }
        .salary-row.highlight strong { color: var(--accent); font-size: 18px; }
      `}</style>
    </div>
  );
}
