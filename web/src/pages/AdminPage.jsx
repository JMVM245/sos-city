import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/auth.css';
import '../styles/admin-panel.css';

const API = import.meta.env.VITE_API_URL;

export default function AdminPage() {
  const [secret,   setSecret]   = useState('');
  const [loggedIn, setLoggedIn] = useState(false);
  const [stats,    setStats]    = useState(null);
  const [codes,    setCodes]    = useState([]);
  const [users,    setUsers]    = useState([]);
  const [doctors,  setDoctors]  = useState([]);
  const [tab,      setTab]      = useState('codes');

  // Generar código
  const [email,    setEmail]    = useState('');
  const [dName,    setDName]    = useState('');
  const [count,    setCount]    = useState(1);
  const [sending,  setSending]  = useState(false);
  const [msg,      setMsg]      = useState('');

  // Reset password
  const [resetEmail,   setResetEmail]   = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetMsg,     setResetMsg]     = useState('');

  const headers = { 'x-admin-secret': secret };

  async function handleLogin(e) {
    e.preventDefault();
    try {
      const res = await axios.get(`${API}/admin/stats`, { headers });
      setStats(res.data);
      setLoggedIn(true);
      load();
    } catch { alert('Clave incorrecta'); }
  }

  async function load() {
    const [c, u, d, s] = await Promise.all([
      axios.get(`${API}/admin/codes`,   { headers }),
      axios.get(`${API}/admin/users`,   { headers }),
      axios.get(`${API}/admin/doctors`, { headers }),
      axios.get(`${API}/admin/stats`,   { headers }),
    ]);
    setCodes(c.data.codes);
    setUsers(u.data.users);
    setDoctors(d.data.doctors);
    setStats(s.data);
  }

  async function generateCode() {
    setSending(true); setMsg('');
    try {
      await axios.post(`${API}/admin/codes/generate`,
        { email: email || undefined, doctorName: dName || undefined, count },
        { headers }
      );
      setMsg(email ? `✅ ${count} código(s) generado(s) y enviado(s) a ${email}` : `✅ ${count} código(s) generado(s)`);
      setEmail(''); setDName(''); setCount(1);
      load();
    } catch (e) { setMsg('❌ ' + (e.response?.data?.error || e.message)); }
    setSending(false);
  }

  async function deleteCode(id) {
    if (!confirm('¿Eliminar este código?')) return;
    try {
      await axios.delete(`${API}/admin/codes/${id}`, { headers });
      load();
    } catch (e) { alert(e.response?.data?.error || 'Error al eliminar'); }
  }

  async function sendReset() {
    if (!resetEmail.trim()) return;
    setResetLoading(true); setResetMsg('');
    try {
      const res = await axios.post(`${API}/admin/reset-password`, { email: resetEmail }, { headers });
      setResetMsg('✅ ' + res.data.message);
      setResetEmail('');
    } catch (e) { setResetMsg('❌ ' + (e.response?.data?.error || 'Error al enviar')); }
    setResetLoading(false);
  }

  // Pantalla de login
  if (!loggedIn) return (
    <div className="admin-login">
      <div className="admin-login__card">
        <div className="admin-login__icon">🔐</div>
        <h1 className="admin-login__title">Panel Administrador</h1>
        <p className="admin-login__sub">S.O.S City — Acceso restringido</p>
        <form onSubmit={handleLogin}>
          <div className="auth-field">
            <label className="auth-label">Clave de administrador</label>
            <input className="auth-input" type="password" value={secret}
              onChange={e => setSecret(e.target.value)} placeholder="••••••••••" required />
          </div>
          <button type="submit" className="btn-auth-submit" style={{ marginTop: 8 }}>
            Acceder
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="admin-panel">

      {/* Navbar */}
      <nav className="admin-nav">
        <div className="admin-nav__brand">🔧 Admin — S.O.S City</div>
        {stats && (
          <div className="admin-nav__stats">
            <div className="admin-stat-pill">👥 <span>{stats.totalUsers}</span> pacientes</div>
            <div className="admin-stat-pill">🩺 <span>{stats.totalDoctors}</span> médicos</div>
            <div className="admin-stat-pill">🔑 <span>{stats.availableCodes}</span> disponibles</div>
            <div className="admin-stat-pill">✅ <span>{stats.usedCodes}</span> usados</div>
          </div>
        )}
      </nav>

      <div className="admin-body">

        {/* Tabs */}
        <div className="admin-tabs">
          {[
            { id: 'codes',   label: '🔑 Códigos' },
            { id: 'users',   label: '👥 Pacientes' },
            { id: 'doctors', label: '🩺 Médicos' },
            { id: 'reset',   label: '🔒 Contraseñas' },
          ].map(t => (
            <button key={t.id} className={`admin-tab ${tab === t.id ? 'admin-tab--active' : ''}`}
              onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>

        {/* ── TAB CÓDIGOS ── */}
        {tab === 'codes' && (
          <>
            {/* Generar */}
            <div className="admin-card">
              <div className="admin-card__header">
                <span className="admin-card__title">Generar código de médico</span>
              </div>
              <div className="gen-form">
                <div className="gen-form__field">
                  <label className="gen-form__label">Nombre del médico</label>
                  <input className="admin-input" value={dName} onChange={e => setDName(e.target.value)} placeholder="Dr. Juan Pérez" />
                </div>
                <div className="gen-form__field">
                  <label className="gen-form__label">Email (para enviar código)</label>
                  <input className="admin-input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="doctor@ejemplo.com" />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <label className="gen-form__label">Cantidad</label>
                  <div className="gen-form__count-row">
                    <input className="gen-form__count-input" type="number" min={1} max={10} value={count}
                      onChange={e => setCount(Math.min(10, Math.max(1, +e.target.value)))} />
                    <button className="btn-admin-primary" onClick={generateCode} disabled={sending}>
                      {sending ? '...' : '+ Generar'}
                    </button>
                  </div>
                </div>
              </div>
              {msg && (
                <div className={`admin-msg ${msg.startsWith('✅') ? 'admin-msg--success' : 'admin-msg--error'}`}>
                  {msg}
                </div>
              )}
            </div>

            {/* Lista */}
            <div className="admin-card">
              <div className="admin-card__header">
                <span className="admin-card__title">Códigos generados</span>
                <span className="admin-card__count">{codes.length} total</span>
              </div>
              {codes.length === 0 ? (
                <div className="admin-empty">No hay códigos generados</div>
              ) : (
                codes.map(c => (
                  <div key={c._id} className="admin-row">
                    <div>
                      <div className={`admin-row__code ${c.used ? 'admin-row__code--used' : ''}`}>{c.code}</div>
                      <div className="admin-row__meta">
                        {new Date(c.createdAt).toLocaleDateString()}
                        {c.usedBy && ` · Usado por ${c.usedBy}`}
                      </div>
                    </div>
                    <div className="admin-row__right">
                      {c.used
                        ? <span className="badge-used">Usado</span>
                        : <span className="badge-available">Disponible</span>
                      }
                      {!c.used && (
                        <button className="btn-admin-danger" onClick={() => deleteCode(c._id)}>
                          🗑 Eliminar
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {/* ── TAB PACIENTES ── */}
        {tab === 'users' && (
          <div className="admin-card">
            <div className="admin-card__header">
              <span className="admin-card__title">Pacientes registrados</span>
              <span className="admin-card__count">{users.length} total</span>
            </div>
            {users.length === 0 ? (
              <div className="admin-empty">No hay pacientes registrados</div>
            ) : (
              users.map(u => (
                <div key={u._id} className="admin-row">
                  <div>
                    <div className="admin-row__name">{u.name}</div>
                    <div className="admin-row__email">{u.email}</div>
                    {u.chatCode && <div style={{ color: '#818cf8', fontSize: 11, fontFamily: 'monospace', marginTop: 2 }}>💬 {u.chatCode}</div>}
                  </div>
                  <div className="admin-row__right">
                    <span style={{ color: '#475569', fontSize: 12 }}>{new Date(u.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ── TAB MÉDICOS ── */}
        {tab === 'doctors' && (
          <div className="admin-card">
            <div className="admin-card__header">
              <span className="admin-card__title">Médicos registrados</span>
              <span className="admin-card__count">{doctors.length} total</span>
            </div>
            {doctors.length === 0 ? (
              <div className="admin-empty">No hay médicos registrados</div>
            ) : (
              doctors.map(d => (
                <div key={d._id} className="admin-row">
                  <div>
                    <div className="admin-row__name">Dr. {d.name}</div>
                    <div className="admin-row__email">{d.email} · {d.specialty}</div>
                    <div style={{ color: '#818cf8', fontSize: 11, fontFamily: 'monospace', marginTop: 2 }}>Código: {d.accessCode}</div>
                  </div>
                  <div className="admin-row__right">
                    <span style={{ color: '#64748b', fontSize: 12 }}>{d.patients?.length || 0} pacientes</span>
                    <span style={{ color: '#475569', fontSize: 12 }}>{new Date(d.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ── TAB CONTRASEÑAS ── */}
        {tab === 'reset' && (
          <>
            <div className="reset-section">
              <div className="reset-section__title">Enviar restablecimiento de contraseña</div>
              <p style={{ color: '#64748b', fontSize: 13, marginBottom: 16, lineHeight: 1.5 }}>
                Ingresa el correo del paciente o médico. Se enviará un enlace para restablecer su contraseña directamente a su email.
              </p>
              <div className="reset-section__row">
                <input className="admin-input" type="email" value={resetEmail}
                  onChange={e => setResetEmail(e.target.value)}
                  placeholder="correo@ejemplo.com" style={{ flex: 1 }} />
                <button className="btn-admin-primary" onClick={sendReset} disabled={resetLoading || !resetEmail}>
                  {resetLoading ? 'Enviando...' : '📧 Enviar enlace'}
                </button>
              </div>
              {resetMsg && (
                <div className={`admin-msg ${resetMsg.startsWith('✅') ? 'admin-msg--success' : 'admin-msg--error'}`}
                  style={{ margin: '12px 0 0' }}>
                  {resetMsg}
                </div>
              )}
            </div>

            {/* Acceso rápido desde listas */}
            <div className="admin-card">
              <div className="admin-card__header">
                <span className="admin-card__title">Reset rápido — Pacientes</span>
              </div>
              {users.map(u => (
                <div key={u._id} className="admin-row">
                  <div>
                    <div className="admin-row__name">{u.name}</div>
                    <div className="admin-row__email">{u.email}</div>
                  </div>
                  <button className="btn-admin-reset" disabled={resetLoading}
                    onClick={() => { setResetEmail(u.email); sendReset(); }}>
                    Enviar reset
                  </button>
                </div>
              ))}
            </div>

            <div className="admin-card">
              <div className="admin-card__header">
                <span className="admin-card__title">Reset rápido — Médicos</span>
              </div>
              {doctors.map(d => (
                <div key={d._id} className="admin-row">
                  <div>
                    <div className="admin-row__name">Dr. {d.name}</div>
                    <div className="admin-row__email">{d.email}</div>
                  </div>
                  <button className="btn-admin-reset" disabled={resetLoading}
                    onClick={() => { setResetEmail(d.email); sendReset(); }}>
                    Enviar reset
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
