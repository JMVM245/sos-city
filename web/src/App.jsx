import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './config/firebase';
import { useAuthStore } from './store/authStore';
import { useSettingsStore } from './store/settingsStore';
import api from './config/api';

import LoginPage     from './pages/LoginPage';
import RegisterPage  from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import PatientPage   from './pages/PatientPage';
import ChatPage      from './pages/ChatPage';
import AdminPage     from './pages/AdminPage';
import AccessibilityPanel from './components/AccessibilityPanel';

import './styles/themes.css';

function ProtectedRoute({ children }) {
  const { doctor, initialized } = useAuthStore();
  if (!initialized) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', background:'var(--bg-page)', color:'var(--text-muted)' }}>
      Cargando...
    </div>
  );
  return doctor ? children : <Navigate to="/login" />;
}

export default function App() {
  const { setUser, setDoctor, setInitialized, clearAuth } = useAuthStore();
  const { theme } = useSettingsStore();

  // Aplicar tema al montar
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          const res = await api.get('/auth/me');
          if (res.data.profile?.role === 'medico') {
            setDoctor(res.data.profile);
          } else {
            clearAuth();
          }
        } catch {
          clearAuth();
        }
      } else {
        clearAuth();
      }
      setInitialized(true);
    });
    return unsub;
  }, []);

  return (
    <>
      <Routes>
        <Route path="/login"    element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/patient/:id" element={<ProtectedRoute><PatientPage /></ProtectedRoute>} />
        <Route path="/chat/:chatCode" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
      <AccessibilityPanel />
    </>
  );
}
