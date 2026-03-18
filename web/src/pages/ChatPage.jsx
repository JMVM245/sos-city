import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { auth } from '../config/firebase';
import { useAuthStore } from '../store/authStore';
import api from '../config/api';

let socket;

export default function ChatPage() {
  const { chatCode }     = useParams();
  const navigate         = useNavigate();
  const { doctor }       = useAuthStore();
  const [messages, setMessages] = useState([]);
  const [text,     setText]     = useState('');
  const [loading,  setLoading]  = useState(true);
  const [typing,   setTyping]   = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    // Cargar historial
    api.get(`/chat/${chatCode}/messages`).then(r => { setMessages(r.data.messages); setLoading(false); });

    // Conectar socket
    socket = io(import.meta.env.VITE_SOCKET_URL);
    socket.emit('join_chat', { chatCode, userId: auth.currentUser?.uid, userName: doctor?.name });

    socket.on('new_message', (msg) => {
      setMessages(prev => [...prev, msg]);
    });

    socket.on('user_typing',      () => setTyping(true));
    socket.on('user_stop_typing', () => setTyping(false));

    return () => { socket.disconnect(); };
  }, [chatCode]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function sendMessage() {
    if (!text.trim()) return;
    socket.emit('send_message', {
      chatCode,
      senderId:   auth.currentUser?.uid,
      senderName: doctor?.name,
      senderRole: 'medico',
      text:       text.trim(),
    });
    setText('');
    socket.emit('stop_typing', { chatCode });
  }

  function handleTyping(val) {
    setText(val);
    if (val) socket.emit('typing', { chatCode, userName: doctor?.name });
    else socket.emit('stop_typing', { chatCode });
  }

  const isMe = (msg) => msg.senderRole === 'medico';

  function formatTime(ts) {
    const d = new Date(ts);
    return `${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}`;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-3">
        <button onClick={() => navigate('/')} className="text-gray-400 hover:text-gray-600 mr-2">← Volver</button>
        <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold">👤</div>
        <div>
          <p className="font-bold text-gray-800">Chat — Código: <span className="font-mono text-indigo-600">{chatCode}</span></p>
          {typing && <p className="text-xs text-green-500">Escribiendo...</p>}
        </div>
      </div>

      {/* Mensajes */}
      <div className="flex-1 overflow-y-auto p-6 space-y-3">
        {loading ? <div className="text-center text-gray-400 py-20">Cargando mensajes...</div>
          : messages.length === 0 ? <div className="text-center text-gray-400 py-20">💬 Inicia la conversación con tu paciente</div>
          : messages.map((msg, i) => (
          <div key={msg._id || i} className={`flex ${isMe(msg) ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${isMe(msg) ? 'bg-green-500 text-white rounded-br-sm' : 'bg-white border border-gray-200 text-gray-800 rounded-bl-sm'}`}>
              {!isMe(msg) && <p className="text-xs font-semibold text-indigo-500 mb-1">{msg.senderName}</p>}
              <p className="text-sm leading-relaxed">{msg.text}</p>
              <p className={`text-xs mt-1 ${isMe(msg) ? 'text-green-100' : 'text-gray-400'}`}>{formatTime(msg.createdAt)}</p>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="bg-white border-t border-gray-200 p-4 flex gap-3">
        <input value={text} onChange={e => handleTyping(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), sendMessage())}
          placeholder="Escribe un mensaje..." maxLength={500}
          className="flex-1 border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-green-400" />
        <button onClick={sendMessage} disabled={!text.trim()}
          className="bg-green-500 hover:bg-green-600 text-white font-bold px-6 py-3 rounded-xl disabled:opacity-40 transition">
          Enviar
        </button>
      </div>
    </div>
  );
}
