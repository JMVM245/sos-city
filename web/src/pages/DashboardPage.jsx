import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../config/firebase';
import { useAuthStore } from '../store/authStore';
import api from '../config/api';
import '../styles/dashboard.css';
import { useT } from '../i18n';
import '../styles/sections.css';
import RemindersSection from './sections/RemindersSections';
import HistorialSection from './sections/HistorialSection';
import PerfilSection    from './sections/PerfilSection';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { doctor, clearAuth } = useAuthStore();
  const t = useT();
  const [patients,    setPatients]    = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [showModal,   setShowModal]   = useState(false);
  const [searchEmail, setSearchEmail] = useState('');
  const [searching,   setSearching]   = useState(false);
  const [notFound,    setNotFound]    = useState(false);
  const [successMsg,  setSuccessMsg]  = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [chatOpen,    setChatOpen]    = useState(false);
  const [activeMenu,  setActiveMenu]  = useState('pacientes');

  useEffect(() => {
    api.get('/doctors/patients').then(r => { setPatients(r.data.patients); setLoading(false); });
  }, []);

  async function handleSearch() {
    if (!searchEmail.trim()) return;
    setSearching(true); setNotFound(false);
    try {
      const res = await api.post('/doctors/patients/add', { patientEmail: searchEmail });
      setSuccessMsg(`✅ ${res.data.patient.name} agregado correctamente.`);
      setSearchEmail(''); setShowModal(false);
      const r = await api.get('/doctors/patients');
      setPatients(r.data.patients);
    } catch (e) {
      const msg = e.response?.data?.error || 'Error';
      if (msg.includes('no encontró')) setNotFound(true);
      else alert(msg);
    } finally { setSearching(false); }
  }

  async function handleLogout() {
    await signOut(auth);
    clearAuth();
    navigate('/login');
  }

  const menuItems = [
    { id: 'pacientes',     icon: '👥', label: t.misPackientes },
    { id: 'recordatorios', icon: '💊', label: t.recordatorios },
    { id: 'historial',     icon: '📋', label: t.historial },
    { id: 'perfil',        icon: '👤', label: t.miPerfil },
  ];

  return (
    <div className="dashboard">

      {/* Fondo S.O.S CITY */}
      <div className="dashboard-bg">
        {[...Array(7)].map((_, i) => (
          <div key={'h'+i} className="dashboard-bg__line-h" style={{ top: `${(i / 7) * 100}%` }} />
        ))}
        {[...Array(7)].map((_, i) => (
          <div key={'v'+i} className="dashboard-bg__line-v" style={{ left: `${(i / 7) * 100}%` }} />
        ))}
        {[...Array(6)].map((_, i) => (
          <div key={'d'+i} className="dashboard-bg__line-diagonal" style={{ transform: `rotate(${-30 + i * 12}deg)` }} />
        ))}
        <div className="dashboard-bg__title-wrap">
          <div className="dashboard-bg__title">S.O.S CITY</div>
          <div className="dashboard-bg__subtitle">WEB</div>
          <div className="dashboard-bg__blur" />
        </div>
        <div className="dashboard-bg__vignette" />
      </div>

      {/* Sidebar izquierdo */}
      <div className={`sidebar ${sidebarOpen ? 'sidebar--open' : 'sidebar--closed'}`}>
        <div className="sidebar__logo">
          <button className="sidebar__logo-icon" onClick={() => setSidebarOpen(!sidebarOpen)} title={sidebarOpen ? 'Cerrar menú' : 'Abrir menú'}>
            🩺
          </button>
          {sidebarOpen && (
            <div style={{ flex: 1 }}>
              <div className="sidebar__logo-name">{t.appName}</div>
              <div className="sidebar__logo-sub">{t.panelMedico}</div>
            </div>
          )}
        </div>

        {sidebarOpen && (
          <div className="sidebar__profile">
            <div className="sidebar__avatar">{doctor?.name?.[0]?.toUpperCase()}</div>
            <div className="sidebar__doctor-name">Dr. {doctor?.name}</div>
            <div className="sidebar__specialty">{doctor?.specialty}</div>
          </div>
        )}

        <nav className="sidebar__nav">
          {menuItems.map(item => (
            <button
              key={item.id}
              className={`sidebar__nav-btn ${activeMenu === item.id ? 'sidebar__nav-btn--active' : ''}`}
              onClick={() => setActiveMenu(item.id)}
            >
              <span className="sidebar__nav-icon">{item.icon}</span>
              {sidebarOpen && item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar__footer">
          <button className="sidebar__logout" onClick={handleLogout}>
            <span className="sidebar__nav-icon">🚪</span>
            {sidebarOpen && t.cerrarSesion}
          </button>
        </div>
      </div>

      {/* Contenido principal */}
      <div className="dashboard-main">
        <div className="dashboard-header">
          <h1 className="dashboard-header__title">
            {menuItems.find(m => m.id === activeMenu)?.icon}{' '}
            {menuItems.find(m => m.id === activeMenu)?.label}
          </h1>
          {activeMenu === 'pacientes' && (
            <button className="btn-add-patient" onClick={() => setShowModal(true)}>
              {t.agregarPaciente}
            </button>
          )}
        </div>

        <div className="dashboard-content">
          {successMsg && (
            <div className="dashboard-success">
              {successMsg}
              <button className="dashboard-success__close" onClick={() => setSuccessMsg('')}>✕</button>
            </div>
          )}

          {activeMenu === 'pacientes' && (
            loading ? (
              <div className="dashboard-empty">
                <div className="dashboard-empty__title">{t.cargando}</div>
              </div>
            ) : patients.length === 0 ? (
              <div className="dashboard-empty">
                <div className="dashboard-empty__icon">👥</div>
                <p className="dashboard-empty__title">{t.sinPacientes}</p>
                <p className="dashboard-empty__sub">{t.sinPacientesSub}</p>
                <button className="btn-add-patient" style={{ marginTop: 20 }} onClick={() => setShowModal(true)}>
                  {t.agregarPaciente}
                </button>
              </div>
            ) : (
              <div>
                {patients.map(p => (
                  <div key={p._id} className="patient-card">
                    <div className="patient-card__avatar">{p.name?.[0]?.toUpperCase()}</div>
                    <div style={{ flex: 1 }}>
                      <div className="patient-card__name">{p.name}</div>
                      <div className="patient-card__email">{p.email}</div>
                      <div className="patient-card__tags">
                        {p.bloodType && <span className="tag-blood">🩸 {p.bloodType}</span>}
                        {p.conditions?.length > 0 && <span className="tag-condition">⚠️ {p.conditions.join(', ')}</span>}
                        {p.chatCode && <span className="tag-chat">💬 {p.chatCode}</span>}
                      </div>
                    </div>
                    <div className="patient-card__actions">
                      <button className="btn-chat" onClick={() => navigate(`/patient/${p._id}`)}>{`💬 ${t.chat}`}</button>
                      <button className="btn-detail" onClick={() => navigate(`/patient/${p._id}`)}>{t.verDetalle}</button>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}

          {activeMenu === 'recordatorios' && <RemindersSection />}
          {activeMenu === 'historial'     && <HistorialSection />}
          {activeMenu === 'perfil'        && <PerfilSection doctor={doctor} />}
        </div>
      </div>

      {/* Panel de chats abajo derecha */}
      <div className="chat-panel">
        <button
          className={`chat-panel__toggle ${!chatOpen ? 'chat-panel__toggle--closed' : ''}`}
          onClick={() => setChatOpen(!chatOpen)}
        >
          <span>{`💬 ${t.chat}`}s {patients.filter(p => p.chatCode).length > 0 && `(${patients.filter(p => p.chatCode).length})`}</span>
          <span>{chatOpen ? '▼' : '▲'}</span>
        </button>

        {chatOpen && (
          <div className="chat-panel__list">
            {patients.filter(p => p.chatCode).length === 0 ? (
              <div className="chat-panel__empty">{t.sinChats}</div>
            ) : (
              patients.filter(p => p.chatCode).map(p => (
                <button key={p._id} className="chat-item" onClick={() => navigate(`/patient/${p._id}`)}>
                  <div className="chat-item__avatar">{p.name?.[0]?.toUpperCase()}</div>
                  <div>
                    <div className="chat-item__name">{p.name}</div>
                    <div className="chat-item__code">{p.chatCode}</div>
                  </div>
                  <span className="chat-item__arrow">→</span>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {/* Modal agregar paciente */}
      {showModal && (
        <div className="modal-dark">
          <div className="modal-dark__box">
            <div className="modal-dark__header">
              <h2 className="modal-dark__title">{t.agregarPacienteTitle}</h2>
              <button className="modal-dark__close" onClick={() => { setShowModal(false); setSearchEmail(''); setNotFound(false); }}>✕</button>
            </div>
            <p className="modal-dark__desc">Ingresa el correo del paciente registrado en {t.appName}.</p>
            <div className="modal-dark__input-row">
              <input
                className="input-dark"
                value={searchEmail}
                onChange={e => { setSearchEmail(e.target.value); setNotFound(false); }}
                placeholder="correo@ejemplo.com"
                type="email"
              />
              <button className="btn-add-patient" onClick={handleSearch} disabled={searching || !searchEmail}>
                {searching ? '...' : t.agregar}
              </button>
            </div>
            {notFound && <p className="modal-dark__error">❌ No se encontró ningún paciente con ese correo.</p>}
          </div>
        </div>
      )}
    </div>
  );
}
