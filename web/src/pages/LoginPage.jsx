import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signInWithPopup, signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { auth, googleProvider } from '../config/firebase';
import { useAuthStore } from '../store/authStore';
import api from '../config/api';
import '../styles/auth.css';
import { useT } from '../i18n';

export default function LoginPage() {
  const navigate = useNavigate();
  const { setDoctor, setUser } = useAuthStore();
  const [email,       setEmail]       = useState('');
  const [password,    setPassword]    = useState('');
  const [error,       setError]       = useState('');
  const t = useT();
  const [loading,     setLoading]     = useState(false);

  // Recuperar contraseña
  const [showForgot,    setShowForgot]    = useState(false);
  const [forgotEmail,   setForgotEmail]   = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotSuccess, setForgotSuccess] = useState('');
  const [forgotError,   setForgotError]   = useState('');

  async function handleGoogle() {
    setLoading(true); setError('');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      setUser(result.user);
      const res = await api.get('/auth/me');
      if (res.data.profile?.role !== 'medico') {
        setError('Esta plataforma es solo para médicos. Usa la app móvil.');
        await auth.signOut(); return;
      }
      setDoctor(res.data.profile);
      navigate('/');
    } catch (e) {
      setError(e.response?.data?.error || 'Error al iniciar sesión');
    } finally { setLoading(false); }
  }

  async function handleEmail(e) {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
      const res = await api.get('/auth/me');
      if (res.data.profile?.role !== 'medico') {
        setError('Esta plataforma es solo para médicos.');
        await auth.signOut(); return;
      }
      setDoctor(res.data.profile);
      navigate('/');
    } catch (e) {
      setError(e.response?.data?.error || 'Correo o contraseña incorrectos');
    } finally { setLoading(false); }
  }

  async function handleForgot(e) {
    e.preventDefault();
    setForgotLoading(true); setForgotError(''); setForgotSuccess('');
    try {
      await sendPasswordResetEmail(auth, forgotEmail);
      setForgotSuccess('✅ Correo enviado. Revisa tu bandeja de entrada.');
      setForgotEmail('');
    } catch (e) {
      setForgotError('No se encontró una cuenta con ese correo.');
    } finally { setForgotLoading(false); }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">

        <div className="auth-logo">
          <div className="auth-logo__icon">🩺</div>
          <h1 className="auth-logo__title">S.O.S City</h1>
          <p className="auth-logo__sub">Panel Médico</p>
        </div>

        {error && <div className="auth-error">{error}</div>}

        <button className="btn-google" onClick={handleGoogle} disabled={loading}>
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" width={18} height={18} alt="Google" />
          Continuar con Google
        </button>

        <div className="auth-divider">o con email</div>

        <form onSubmit={handleEmail}>
          <div className="auth-field">
            <label className="auth-label">Correo electrónico</label>
            <input className="auth-input" type="email" value={email}
              onChange={e => setEmail(e.target.value)} placeholder="doctor@ejemplo.com" required />
          </div>

          <div className="auth-field">
            <label className="auth-label">Contraseña</label>
            <input className="auth-input" type="password" value={password}
              onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
          </div>

          <button type="button" className="auth-forgot" onClick={() => { setShowForgot(true); setForgotEmail(email); }}>
            ¿Olvidaste tu contraseña?
          </button>

          <button type="submit" className="btn-auth-submit" disabled={loading}>
            {loading ? 'Iniciando sesión...' : 'Iniciar sesión'}
          </button>
        </form>

        <p className="auth-footer">
          ¿Primera vez? <Link to="/register">Crear cuenta médica</Link>
        </p>
      </div>

      {/* Modal recuperar contraseña */}
      {showForgot && (
        <div className="forgot-overlay" onClick={e => e.target === e.currentTarget && setShowForgot(false)}>
          <div className="forgot-box">
            <h2 className="forgot-title">Recuperar contraseña</h2>
            <p className="forgot-desc">Ingresa tu correo y te enviaremos un enlace para restablecer tu contraseña.</p>

            {forgotError && <div className="auth-error">{forgotError}</div>}

            <form onSubmit={handleForgot}>
              <div className="auth-field">
                <label className="auth-label">Correo electrónico</label>
                <input className="auth-input" type="email" value={forgotEmail}
                  onChange={e => setForgotEmail(e.target.value)} placeholder="doctor@ejemplo.com" required />
              </div>

              {forgotSuccess && <div className="forgot-success">{forgotSuccess}</div>}

              <div className="forgot-actions">
                <button type="submit" className="btn-forgot-send" disabled={forgotLoading}>
                  {forgotLoading ? 'Enviando...' : 'Enviar enlace'}
                </button>
                <button type="button" className="btn-forgot-cancel" onClick={() => { setShowForgot(false); setForgotSuccess(''); setForgotError(''); }}>
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}