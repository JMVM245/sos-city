import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { auth } from '../config/firebase';
import { useAuthStore } from '../store/authStore';
import api from '../config/api';
import '../styles/patient.css';
import { useT } from '../i18n';

const UNITS = ['mg', 'ml', 'tableta', 'cápsula', 'gotas'];
let socket;

export default function PatientPage() {
  const { id }       = useParams();
  const navigate     = useNavigate();
  const { doctor }   = useAuthStore();
  const t = useT();
  const bottomRef    = useRef(null);

  const [data,     setData]     = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formType, setFormType] = useState('medication');
  const [saving,   setSaving]   = useState(false);

  // Chat state
  const [chatOpen,  setChatOpen]  = useState(false);
  const [messages,  setMessages]  = useState([]);
  const [text,      setText]      = useState('');
  const [typing,    setTyping]    = useState(false);
  const [chatReady, setChatReady] = useState(false);

  const [title,    setTitle]    = useState('');
  const [dose,     setDose]     = useState('');
  const [unit,     setUnit]     = useState('mg');
  const [time,     setTime]     = useState('08:00');
  const [notes,    setNotes]    = useState('');
  const [motivMsg, setMotivMsg] = useState('');

  async function load() {
    const res = await api.get(`/doctors/patients/${id}`);
    setData(res.data);
    setLoading(false);
  }

  useEffect(() => { load(); }, [id]);

  // Abrir/cerrar chat
  useEffect(() => {
    if (!chatOpen || !data?.patient?.chatCode) return;

    const chatCode = data.patient.chatCode;
    api.get(`/chat/${chatCode}/messages`).then(r => {
      setMessages(r.data.messages);
      setChatReady(true);
    });

    socket = io(import.meta.env.VITE_SOCKET_URL);
    socket.emit('join_chat', { chatCode, userId: auth.currentUser?.uid, userName: doctor?.name });
    socket.on('new_message', msg => setMessages(prev => [...prev, msg]));
    socket.on('user_typing',      () => setTyping(true));
    socket.on('user_stop_typing', () => setTyping(false));

    return () => { socket?.disconnect(); setChatReady(false); };
  }, [chatOpen, data]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function sendMessage() {
    if (!text.trim() || !socket) return;
    socket.emit('send_message', {
      chatCode:   data.patient.chatCode,
      senderId:   auth.currentUser?.uid,
      senderName: doctor?.name,
      senderRole: 'medico',
      text:       text.trim(),
    });
    setText('');
    socket.emit('stop_typing', { chatCode: data.patient.chatCode });
  }

  function handleTyping(val) {
    setText(val);
    if (!socket) return;
    if (val) socket.emit('typing', { chatCode: data.patient.chatCode, userName: doctor?.name });
    else socket.emit('stop_typing', { chatCode: data.patient.chatCode });
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    await api.post('/doctors/reminders', {
      patientId: id, type: formType, title,
      dose: formType === 'medication' ? `${dose} ${unit}` : '',
      time, notes, motivationalMsg: motivMsg,
    });
    setShowForm(false);
    setTitle(''); setDose(''); setTime('08:00'); setNotes(''); setMotivMsg('');
    load();
    setSaving(false);
  }

  async function handleDelete(remId) {
    if (!confirm('¿Eliminar este recordatorio?')) return;
    await api.delete(`/doctors/reminders/${remId}`);
    load();
  }

  function formatTime(ts) {
    const d = new Date(ts);
    return `${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}`;
  }

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', background:'#0f1117', color:'#475569' }}>
      Cargando...
    </div>
  );

  const { patient, reminders } = data;
  const medications = reminders?.filter(r => r.type === 'medication') || [];
  const habits      = reminders?.filter(r => r.type === 'habit')      || [];

  return (
    <div className="patient-page">
      <div className="patient-inner">

        <button className="back-btn" onClick={() => navigate('/')}>{t.volver}</button>

        {/* Cabecera paciente */}
        <div className="patient-hero">
          <div className="patient-hero__avatar">{patient.name?.[0]?.toUpperCase()}</div>
          <div style={{ flex: 1 }}>
            <h1 className="patient-hero__name">{patient.name}</h1>
            <p className="patient-hero__email">{patient.email}</p>
            <div className="patient-hero__tags">
              {patient.bloodType && <span className="tag-sm tag-red">🩸 {patient.bloodType}</span>}
              {patient.weight    && <span className="tag-sm tag-blue">⚖️ {patient.weight}kg</span>}
              {patient.height    && <span className="tag-sm tag-blue">📏 {patient.height}cm</span>}
            </div>
          </div>
          {patient.chatCode && (
            <button
              className={`btn-chat-hero ${chatOpen ? 'btn-chat-hero--active' : ''}`}
              onClick={() => setChatOpen(!chatOpen)}
            >
              💬 {chatOpen ? '{t.cerrarChat}' : 'Chat'}
            </button>
          )}
        </div>

        {/* Panel de chat desplegable */}
        {chatOpen && (
          <div className="chat-drawer">
            <div className="chat-drawer__header">
              <span className="chat-drawer__title">Chat con {patient.name}</span>
              {typing && <span className="chat-drawer__typing">Escribiendo...</span>}
            </div>

            <div className="chat-drawer__messages">
              {!chatReady ? (
                <div className="chat-drawer__empty">{t.cargandoMensajes}</div>
              ) : messages.length === 0 ? (
                <div className="chat-drawer__empty">{t.iniciaConversacion}</div>
              ) : (
                messages.map((msg, i) => {
                  const isMe = msg.senderRole === 'medico';
                  return (
                    <div key={msg._id || i} className={isMe ? 'bubble-me' : 'bubble-other'}>
                      {!isMe && <div className="bubble__sender">{msg.senderName}</div>}
                      <div className="bubble__text">{msg.text}</div>
                      <div className="bubble__time">{formatTime(msg.createdAt)}</div>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>

            <div className="chat-drawer__input-row">
              <input
                className="chat-input"
                value={text}
                onChange={e => handleTyping(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), sendMessage())}
                placeholder="{t.escribeMensaje}"
                maxLength={500}
              />
              <button className="chat-send-btn" onClick={sendMessage} disabled={!text.trim()}>
                {t.enviar}
              </button>
            </div>
          </div>
        )}

        {/* Info médica */}
        {(patient.conditions?.length > 0 || patient.allergies?.length > 0) && (
          <div className="medical-grid">
            {patient.conditions?.length > 0 && (
              <div className="medical-card">
                <p className="medical-card__title medical-card__title--yellow">{t.condiciones}</p>
                <p className="medical-card__body">{patient.conditions.join(', ')}</p>
              </div>
            )}
            {patient.allergies?.length > 0 && (
              <div className="medical-card">
                <p className="medical-card__title medical-card__title--red">{t.alergias}</p>
                <p className="medical-card__body">{patient.allergies.join(', ')}</p>
              </div>
            )}
          </div>
        )}

        {/* Botones agregar */}
        <div className="action-row">
          <button className="btn-medication" onClick={() => { setFormType('medication'); setShowForm(true); }}>
            {t.masMedicamento}
          </button>
          <button className="btn-habit" onClick={() => { setFormType('habit'); setShowForm(true); }}>
            {t.masHabito}
          </button>
        </div>

        {/* Formulario */}
        {showForm && (
          <div className="reminder-form">
            <h3 className="reminder-form__title">
              {formType === 'medication' ? '{t.nuevaMedicamento}' : '{t.nuevoHabito}'}
            </h3>
            <form onSubmit={handleSave}>
              <div className="form-field">
                <input className="form-input" value={title} onChange={e => setTitle(e.target.value)} placeholder="Nombre *" required />
              </div>
              {formType === 'medication' && (
                <div className="form-row form-field">
                  <input className="form-input" value={dose} onChange={e => setDose(e.target.value)} placeholder="Dosis *" required />
                  <select className="form-select" value={unit} onChange={e => setUnit(e.target.value)}>
                    {UNITS.map(u => <option key={u}>{u}</option>)}
                  </select>
                </div>
              )}
              <div className="form-field">
                <input className="form-input" value={time} onChange={e => setTime(e.target.value)} placeholder="Hora (HH:MM)" required pattern="\d{1,2}:\d{2}" />
              </div>
              <div className="form-field">
                <input className="form-input" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Notas (opcional)" />
              </div>
              {formType === 'habit' && (
                <div className="form-field">
                  <input className="form-input" value={motivMsg} onChange={e => setMotivMsg(e.target.value)} placeholder="Mensaje motivacional" />
                </div>
              )}
              <div className="form-actions">
                <button type="submit" className="btn-save" disabled={saving}>
                  {saving ? t.guardando : t.guardarBtn}
                </button>
                <button type="button" className="btn-cancel" onClick={() => setShowForm(false)}>Cancelar</button>
              </div>
            </form>
          </div>
        )}

        {/* Medicamentos */}
        <ReminderSection title="💊 Medicamentos" items={medications} type="med" onDelete={handleDelete} />
        <ReminderSection title="✨ Hábitos" items={habits} type="habit" onDelete={handleDelete} />
      </div>
    </div>
  );
}

function ReminderSection({ title, items, type, onDelete }) {
  return (
    <div className="reminder-section">
      <h2 className="reminder-section__title">
        {title} <span className="reminder-section__count">({items.length})</span>
      </h2>
      {items.length === 0 ? (
        <p className="reminder-empty">Sin {type === 'med' ? 'medicamentos' : 'hábitos'} asignados</p>
      ) : (
        items.map(item => (
          <div key={item._id} className={`reminder-item reminder-item--${type}`}>
            <div className="reminder-item__body">
              <p className="reminder-item__title">{item.title}</p>
              {item.dose  && <p className="reminder-item__detail">💊 {item.dose}</p>}
              {item.notes && <p className="reminder-item__detail">📝 {item.notes}</p>}
              {item.motivationalMsg && <p className="reminder-item__motiv">"{item.motivationalMsg}"</p>}
              <p className="reminder-item__time">⏰ {item.time} — Diario</p>
            </div>
            <button className="btn-delete" onClick={() => onDelete(item._id)}>🗑️</button>
          </div>
        ))
      )}
    </div>
  );
}