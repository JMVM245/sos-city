import React, { useState } from 'react';
import { useSettingsStore } from '../store/settingsStore';
import { useT } from '../i18n';
import '../styles/accessibility.css';

export default function AccessibilityPanel() {
  const { theme, lang, setTheme, setLang } = useSettingsStore();
  const [open, setOpen] = useState(false);
  const t = useT();

  return (
    <>
      <button className="a11y-fab" onClick={() => setOpen(!open)} title={t.accesibilidad}>
        ⚙️
      </button>

      {open && (
        <div className="a11y-panel">
          <div className="a11y-panel__header">
            <span className="a11y-panel__title">{t.accesibilidad}</span>
            <button className="a11y-panel__close" onClick={() => setOpen(false)}>✕</button>
          </div>

          {/* Tema */}
          <div className="a11y-section">
            <div className="a11y-section__label">{t.tema}</div>
            <div className="a11y-toggle-row">
              <button className={`a11y-toggle-btn ${theme === 'dark'  ? 'a11y-toggle-btn--active' : ''}`} onClick={() => setTheme('dark')}>
                🌙 {t.oscuro}
              </button>
              <button className={`a11y-toggle-btn ${theme === 'light' ? 'a11y-toggle-btn--active' : ''}`} onClick={() => setTheme('light')}>
                ☀️ {t.claro}
              </button>
            </div>
          </div>

          {/* Idioma — sin reload */}
          <div className="a11y-section">
            <div className="a11y-section__label">{t.idioma}</div>
            <div className="a11y-toggle-row">
              <button className={`a11y-toggle-btn ${lang === 'es' ? 'a11y-toggle-btn--active' : ''}`} onClick={() => setLang('es')}>
                🇨🇴 {t.espanol}
              </button>
              <button className={`a11y-toggle-btn ${lang === 'en' ? 'a11y-toggle-btn--active' : ''}`} onClick={() => setLang('en')}>
                🇺🇸 {t.ingles}
              </button>
            </div>
          </div>

          {/* Preview colores */}
          <div className="a11y-section">
            <div className="a11y-section__label">{t.colores}</div>
            <div className="a11y-colors-preview">
              <div className="a11y-color-dot" style={{ background: theme === 'dark' ? '#0a0e1a' : '#f0f4ff' }} />
              <div className="a11y-color-dot" style={{ background: theme === 'dark' ? '#111827' : '#ffffff' }} />
              <div className="a11y-color-dot" style={{ background: '#3b82f6' }} />
              <div className="a11y-color-dot" style={{ background: '#2563eb' }} />
              <div className="a11y-color-dot" style={{ background: '#dc2626' }} />
              <div className="a11y-color-dot" style={{ background: theme === 'dark' ? '#f0f6ff' : '#0f172a' }} />
            </div>
            <div className="a11y-color-labels">
              <span>{theme === 'dark' ? (lang === 'es' ? 'Negro + Azul' : 'Black + Blue') : (lang === 'es' ? 'Blanco + Azul' : 'White + Blue')}</span>
            </div>
          </div>
        </div>
      )}

      {open && <div className="a11y-overlay" onClick={() => setOpen(false)} />}
    </>
  );
}
