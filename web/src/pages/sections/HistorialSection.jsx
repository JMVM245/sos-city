import React, { useState, useEffect } from 'react';
import api from '../../config/api';
import { useT } from '../../i18n';

export default function HistorialSection() {
  const t = useT();
  const [patients, setPatients] = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    api.get('/doctors/patients')
      .then(r => { setPatients(r.data.patients || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ color: '#475569', padding: 40, textAlign: 'center' }}>{t.cargando}</div>;

  if (patients.length === 0) return (
    <div className="dashboard-empty">
      <div className="dashboard-empty__icon">📋</div>
      <p className="dashboard-empty__title">{t.sinHistorial}</p>
      <p className="dashboard-empty__sub">{t.sinHistorialSub}</p>
    </div>
  );

  return (
    <div className="history-list">
      {patients.map(p => (
        <div key={p._id} className="history-item">
          <div style={{
            width: 40, height: 40, borderRadius: '50%',
            background: '#1e293b', border: '2px solid #2d3748',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#dc2626', fontWeight: 700, fontSize: 16, flexShrink: 0,
          }}>
            {p.name?.[0]?.toUpperCase()}
          </div>
          <div className="history-item__body">
            <div className="history-item__title">{p.name}</div>
            <div className="history-item__sub">
              {p.email}
              {p.bloodType && ` · 🩸 ${p.bloodType}`}
              {p.conditions?.length > 0 && ` · ⚠️ ${p.conditions.join(', ')}`}
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
              {p.weight && <span style={{ background: '#0a1020', color: '#60a5fa', fontSize: 11, padding: '2px 8px', borderRadius: 20, border: '1px solid #1e3a5f' }}>⚖️ {p.weight}kg</span>}
              {p.height && <span style={{ background: '#0a1020', color: '#60a5fa', fontSize: 11, padding: '2px 8px', borderRadius: 20, border: '1px solid #1e3a5f' }}>📏 {p.height}cm</span>}
              {p.allergies?.length > 0 && <span style={{ background: '#1a1000', color: '#fbbf24', fontSize: 11, padding: '2px 8px', borderRadius: 20, border: '1px solid #3d2800' }}>🚫 {p.allergies.join(', ')}</span>}
            </div>
          </div>
          <div className="history-item__date">
            {p.createdAt ? new Date(p.createdAt).toLocaleDateString(t === 'en' ? 'en-US' : 'es-CO', { day: '2-digit', month: 'short', year: 'numeric' }) : ''}
          </div>
        </div>
      ))}
    </div>
  );
}