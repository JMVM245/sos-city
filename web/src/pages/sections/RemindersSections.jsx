import React, { useState, useEffect } from 'react';
import api from '../../config/api';
import { useT } from '../../i18n';

const TYPE_CLASS = { medication: 'med', habit: 'habit', meal: 'meal' };

export default function RemindersSection() {
  const t = useT();
  const [reminders, setReminders] = useState([]);
  const [loading,   setLoading]   = useState(true);

  useEffect(() => {
    api.get('/doctors/reminders/all')
      .then(r => { setReminders(r.data.reminders || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ color: '#475569', padding: 40, textAlign: 'center' }}>{t.cargando}</div>;

  const meds   = reminders.filter(r => r.type === 'medication');
  const habits = reminders.filter(r => r.type === 'habit');
  const meals  = reminders.filter(r => r.type === 'meal');

  if (reminders.length === 0) return (
    <div className="dashboard-empty">
      <div className="dashboard-empty__icon">💊</div>
      <p className="dashboard-empty__title">{t.sinRecordatorios}</p>
      <p className="dashboard-empty__sub">{t.sinRecordatoriosSub}</p>
    </div>
  );

  return (
    <div>
      {meds.length > 0 && (
        <>
          <div className="reminders-section-title">💊 {t.medicamentos} ({meds.length})</div>
          <div className="reminders-grid">
            {meds.map(r => <ReminderCard key={r._id} r={r} t={t} />)}
          </div>
        </>
      )}
      {habits.length > 0 && (
        <>
          <div className="reminders-section-title">✨ {t.habitos} ({habits.length})</div>
          <div className="reminders-grid">
            {habits.map(r => <ReminderCard key={r._id} r={r} t={t} />)}
          </div>
        </>
      )}
      {meals.length > 0 && (
        <>
          <div className="reminders-section-title">🥗 {t.comidas} ({meals.length})</div>
          <div className="reminders-grid">
            {meals.map(r => <ReminderCard key={r._id} r={r} t={t} />)}
          </div>
        </>
      )}
    </div>
  );
}

function ReminderCard({ r, t }) {
  const cls = TYPE_CLASS[r.type] || 'habit';
  const typeLabel = { medication: t.medicamento, habit: t.habito, meal: t.comida };
  return (
    <div className="reminder-card">
      <div className="reminder-card__type">
        <span className={`reminder-card__badge reminder-card__badge--${cls}`}>
          {typeLabel[r.type] || r.type}
        </span>
        {!r.isActive && <span style={{ color: '#334155', fontSize: 10 }}>Inactive</span>}
      </div>
      <div className="reminder-card__title">{r.title}</div>
      {r.dose  && <div className="reminder-card__detail">💊 {r.dose}</div>}
      {r.notes && <div className="reminder-card__detail">📝 {r.notes}</div>}
      {r.motivationalMsg && <div className="reminder-card__motiv">"{r.motivationalMsg}"</div>}
      <div className="reminder-card__footer">
        <span className="reminder-card__time">⏰ {r.time} {r.days?.length > 0 ? `· ${r.days.join(', ')}` : `· ${t.diario}`}</span>
        {r.patientId?.name && <span className="reminder-card__doctor">👤 {r.patientId.name}</span>}
      </div>
    </div>
  );
}