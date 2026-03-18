import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signInWithPopup, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth, googleProvider } from '../config/firebase';
import { useAuthStore } from '../store/authStore';
import api from '../config/api';
import '../styles/auth.css';
import { useT } from '../i18n';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { setDoctor, setUser } = useAuthStore();
  const [name,       setName]       = useState('');
  const [email,      setEmail]      = useState('');
  const [password,   setPassword]   = useState('');
  const [specialty,  setSpecialty]  = useState('');
  const [accessCode, setAccessCode] = useState('');
  const [error,      setError]      = useState('');
  const t = useT();
  const [loading,    setLoading]    = useState(false);

  async function register(firebaseUser) {
    const token = await firebaseUser.getIdToken();
    const res = await api.post('/auth/register/doctor', {
      firebaseToken: token,
      name:          name || firebaseUser.displayName,
      specialty,
      accessCode:    accessCode.toUpperCase(),
    });
    setDoctor(res.data.doctor);
    navigate('/');
  }

  async function handleGoogle() {
    if (!accessCode.trim()) return setError('Ingresa tu código de acceso primero');
    setLoading(true); setError('');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      setUser(result.user);
      await register(result.user);
    } catch (e) {
      setError(e.response?.data?.error || e.message);
      await auth.signOut();
    } finally { setLoading(false); }
  }

  async function handleEmail(e) {
    e.preventDefault();
    if (!accessCode.trim()) return setError('Ingresa tu código de acceso');
    setLoading(true); setError('');
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      setUser(cred.user);
      await register(cred.user);
    } catch (e) {
      setError(e.response?.data?.error || e.message);
      await auth.signOut();
    } finally { setLoading(false); }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">

        <div className="auth-logo">
          <div className="auth-logo__icon">🩺</div>
          <h1 className="auth-logo__title">Registro Médico</h1>
          <p className="auth-logo__sub">Necesitas un código de acceso autorizado</p>
        </div>

        {error && <div className="auth-error">{error}</div>}

        {/* Código de acceso */}
        <div className="auth-code-box">
          <label className="auth-code-label">🔑 Código de acceso médico *</label>
          <input
            className="auth-code-input"
            value={accessCode}
            onChange={e => setAccessCode(e.target.value.toUpperCase())}
            placeholder="AB12CD34"
            maxLength={10}
          />
          <p className="auth-code-hint">Código enviado por el administrador a tu correo</p>
        </div>

        <button className="btn-google" onClick={handleGoogle} disabled={loading || !accessCode}>
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" width={18} height={18} alt="Google" />
          Registrarme con Google
        </button>

        <div className="auth-divider">o con email</div>

        <form onSubmit={handleEmail}>
          <div className="auth-field">
            <label className="auth-label">Nombre completo</label>
            <input className="auth-input" value={name} onChange={e => setName(e.target.value)}
              placeholder="Dr. Juan Pérez" required />
          </div>

          <div className="auth-field">
            <label className="auth-label">Especialidad</label>
            <input className="auth-input" value={specialty} onChange={e => setSpecialty(e.target.value)}
              placeholder="Ej: Cardiología" />
          </div>

          <div className="auth-field">
            <label className="auth-label">Correo electrónico</label>
            <input className="auth-input" type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="doctor@ejemplo.com" required />
          </div>

          <div className="auth-field">
            <label className="auth-label">Contraseña</label>
            <input className="auth-input" type="password" value={password} onChange={e => setPassword(e.target.value)}
              placeholder={t.contrasenaMin} required minLength={8} />
          </div>

          <button type="submit" className="btn-auth-submit" disabled={loading || !accessCode} style={{ marginTop: 8 }}>
            {loading ? 'Creando cuenta...' : 'Crear cuenta médica'}
          </button>
        </form>

        <p className="auth-footer">
          ¿Ya tienes cuenta? <Link to="/login">Iniciar sesión</Link>
        </p>
      </div>
    </div>
  );
}