import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../api';

export default function Certificates() {
  const [certs, setCerts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({
    name: '',
    organization: '',
    obtainedDate: '',
    expiryDate: '',
    completed: false,
    notes: ''
  });
  const [message, setMessage] = useState('');

  const load = () => api.getCertificates().then(setCerts);
  useEffect(() => { load(); }, []);

  const resetForm = () => {
    setForm({ name: '', organization: '', obtainedDate: '', expiryDate: '', completed: false, notes: '' });
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.addCertificate(form);
      setMessage('Sertifika eklendi!');
      resetForm();
      await load();
    } catch (err) {
      setMessage(err.message);
    }
  };

  const toggleComplete = async (cert) => {
    await api.updateCertificate(cert._id, { completed: !cert.completed });
    await load();
  };

  const isExpired = (date) => date && new Date(date) < new Date();

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1>Dalış Sertifikası Takibi</h1>
          <p>Aldığınız dalış sertifikalarını yönetin</p>
        </div>
        <button className="btn btn-accent" onClick={() => setShowForm(!showForm)}>
          + Sertifika Ekle
        </button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            className="card"
            style={{ marginBottom: 24 }}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <h3 style={{ marginBottom: 16 }}>Yeni Sertifika</h3>
            <form onSubmit={handleSubmit}>
              <div className="grid-2">
                <div className="form-group">
                  <label>Sertifika Adı</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    required
                    placeholder="Örn: Open Water Diver"
                  />
                </div>
                <div className="form-group">
                  <label>Kuruluş</label>
                  <input
                    type="text"
                    value={form.organization}
                    onChange={e => setForm({ ...form, organization: e.target.value })}
                    placeholder="Örn: PADI, SSI"
                  />
                </div>
                <div className="form-group">
                  <label>Alınma Tarihi</label>
                  <input
                    type="date"
                    value={form.obtainedDate}
                    onChange={e => setForm({ ...form, obtainedDate: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Geçerlilik Tarihi</label>
                  <input
                    type="date"
                    value={form.expiryDate}
                    onChange={e => setForm({ ...form, expiryDate: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Notlar</label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={e => setForm({ ...form, notes: e.target.value })}
                />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={form.completed}
                  onChange={e => setForm({ ...form, completed: e.target.checked })}
                />
                Tamamlandı olarak işaretle
              </label>
              {message && <div className="alert alert-success">{message}</div>}
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="submit" className="btn btn-primary">Kaydet</button>
                <button type="button" className="btn btn-outline" onClick={resetForm}>İptal</button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid-2">
        <div>
          <h3 style={{ marginBottom: 12 }}>Sertifika Listesi</h3>
          {certs.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>
              Henüz sertifika eklenmemiş
            </div>
          ) : (
            certs.map((cert, i) => (
              <motion.div
                key={cert._id}
                className={`card cert-card ${selected?._id === cert._id ? 'selected' : ''}`}
                style={{ marginBottom: 12, cursor: 'pointer' }}
                onClick={() => setSelected(cert)}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <strong>{cert.name}</strong>
                    <div style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
                      {new Date(cert.obtainedDate).toLocaleDateString('tr-TR')}
                      {cert.organization && ` · ${cert.organization}`}
                    </div>
                  </div>
                  <span className={`badge ${cert.completed ? 'badge-completed' : 'badge-pending'}`}>
                    {cert.completed ? 'Tamamlandı' : 'Devam Ediyor'}
                  </span>
                </div>
              </motion.div>
            ))
          )}
        </div>

        <div>
          <h3 style={{ marginBottom: 12 }}>Sertifika Detayı</h3>
          {selected ? (
            <motion.div className="card" key={selected._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <h2 style={{ color: 'var(--primary)', marginBottom: 8 }}>{selected.name}</h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>
                {selected.name} – {new Date(selected.obtainedDate).toLocaleDateString('tr-TR')}
              </p>
              <div className="cert-details">
                <div className="detail-row">
                  <span>Kuruluş</span>
                  <strong>{selected.organization || '-'}</strong>
                </div>
                <div className="detail-row">
                  <span>Alınma Tarihi</span>
                  <strong>{new Date(selected.obtainedDate).toLocaleDateString('tr-TR')}</strong>
                </div>
                <div className="detail-row">
                  <span>Geçerlilik</span>
                  <strong style={{ color: isExpired(selected.expiryDate) ? 'var(--danger)' : 'inherit' }}>
                    {selected.expiryDate
                      ? new Date(selected.expiryDate).toLocaleDateString('tr-TR')
                      : 'Süresiz'}
                    {isExpired(selected.expiryDate) && ' (Süresi dolmuş)'}
                  </strong>
                </div>
                <div className="detail-row">
                  <span>Durum</span>
                  <strong>{selected.completed ? 'Tamamlandı' : 'Devam Ediyor'}</strong>
                </div>
                {selected.notes && (
                  <div className="detail-row">
                    <span>Notlar</span>
                    <strong>{selected.notes}</strong>
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                <button className="btn btn-primary" onClick={() => toggleComplete(selected)}>
                  {selected.completed ? 'Tamamlanmadı İşaretle' : 'Tamamlandı İşaretle'}
                </button>
                <button
                  className="btn btn-danger"
                  onClick={async () => {
                    await api.deleteCertificate(selected._id);
                    setSelected(null);
                    await load();
                  }}
                >
                  Sil
                </button>
              </div>
            </motion.div>
          ) : (
            <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>
              Detayları görmek için bir sertifika seçin
            </div>
          )}
        </div>
      </div>

      <style>{`
        .cert-card.selected { border-color: var(--primary); box-shadow: 0 0 0 2px rgba(0,123,255,0.2); }
        .cert-details { display: flex; flex-direction: column; gap: 10px; }
        .detail-row {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          border-bottom: 1px solid var(--border);
        }
        .detail-row span { color: var(--text-muted); }
      `}</style>
    </div>
  );
}
