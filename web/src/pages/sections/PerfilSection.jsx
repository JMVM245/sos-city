import React, { useState } from 'react';
import api from '../../config/api';
import { useT } from '../../i18n';

export default function PerfilSection({ doctor }) {
  const t = useT();
  const [editing,   setEditing]   = useState(false);
  const [saving,    setSaving]    = useState(false);
  const [success,   setSuccess]   = useState('');
  const [name,      setName]      = useState(doctor?.name      || '');
  const [specialty, setSpecialty] = useState(doctor?.specialty || '');

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true); setSuccess('');
    try {
      await api.put('/doctors/profile', { name, specialty });
      setSuccess(t.perfilActualizado);
      setEditing(false);
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  }

  function handleCancel() {
    setName(doctor?.name || '');
    setSpecialty(doctor?.specialty || '');
    setEditing(false);
  }

  return (
    <div className="profile-section">
      {success && <div className="profile-success">{success}</div>}

      <div className="profile-card">
        <div className="profile-avatar-row">
          <div className="profile-avatar">{doctor?.name?.[0]?.toUpperCase()}</div>
          <div>
            <div className="profile-name">Dr. {doctor?.name}</div>
            <div className="profile-specialty">{doctor?.specialty || '—'}</div>
            <div className="profile-email">{doctor?.email}</div>
          </div>
          {!editing && (
            <button className="btn-profile-edit" style={{ marginLeft: 'auto' }} onClick={() => setEditing(true)}>
              {t.editar}
            </button>
          )}
        </div>

        {!editing && (
          <div className="profile-info-grid">
            <div className="profile-info-item">
              <span className="profile-info-label">{t.nombre}</span>
              <span className="profile-info-value">{doctor?.name}</span>
            </div>
            <div className="profile-info-item">
              <span className="profile-info-label">{t.especialidad}</span>
              <span className="profile-info-value">{doctor?.specialty || <em className="profile-info-value--empty">—</em>}</span>
            </div>
            <div className="profile-info-item">
              <span className="profile-info-label">{t.correo}</span>
              <span className="profile-info-value">{doctor?.email}</span>
            </div>
            <div className="profile-info-item">
              <span className="profile-info-label">{t.codigoAccesoLabel}</span>
              <span className="profile-info-value" style={{ fontFamily: 'monospace', letterSpacing: '0.1em' }}>{doctor?.accessCode}</span>
            </div>
            <div className="profile-info-item">
              <span className="profile-info-label">{t.pacientesAsignados}</span>
              <span className="profile-info-value">{doctor?.patients?.length || 0}</span>
            </div>
            <div className="profile-info-item">
              <span className="profile-info-label">{t.miembroDesde}</span>
              <span className="profile-info-value">
                {doctor?.createdAt ? new Date(doctor.createdAt).toLocaleDateString('es-CO', { day: '2-digit', month: 'long', year: 'numeric' }) : '—'}
              </span>
            </div>
          </div>
        )}

        {editing && (
          <form onSubmit={handleSave}>
            <div className="profile-section-title">{t.editarInfo}</div>
            <div className="profile-edit-grid">
              <div className="profile-field">
                <label className="profile-label">{t.nombreCompleto}</label>
                <input className="profile-input" value={name} onChange={e => setName(e.target.value)} required />
              </div>
              <div className="profile-field">
                <label className="profile-label">{t.especialidad}</label>
                <input className="profile-input" value={specialty} onChange={e => setSpecialty(e.target.value)} />
              </div>
            </div>
            <div className="profile-actions">
              <button type="submit" className="btn-profile-save" disabled={saving}>
                {saving ? t.guardando : t.guardarCambios}
              </button>
              <button type="button" className="btn-profile-cancel" onClick={handleCancel}>{t.cancelar}</button>
            </div>
          </form>
        )}
      </div>

      <div className="profile-card">
        <div className="profile-section-title">{t.infoAccount}</div>
        <div className="profile-info-grid">
          <div className="profile-info-item">
            <span className="profile-info-label">{t.rol}</span>
            <span className="profile-info-value" style={{ color: '#818cf8' }}>{t.medico}</span>
          </div>
          <div className="profile-info-item">
            <span className="profile-info-label">{t.estado}</span>
            <span style={{ color: '#4ade80', fontSize: 13 }}>● {t.activo}</span>
          </div>
        </div>
        <div style={{ marginTop: 16, padding: '12px 14px', background: '#0f1117', borderRadius: 8, border: '1px solid #1e2535' }}>
          <p style={{ color: '#475569', fontSize: 12, margin: 0, lineHeight: 1.6 }}>
            {t === 'en'
              ? 'To change your password or email, contact the system administrator or use the "Forgot your password?" option on the login screen.'
              : 'Para cambiar tu contraseña o correo electrónico, contacta al administrador del sistema o usa la opción "¿Olvidaste tu contraseña?" en la pantalla de inicio de sesión.'
            }
          </p>
        </div>
      </div>
    </div>
  );
}