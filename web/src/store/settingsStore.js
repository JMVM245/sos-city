import { create } from 'zustand';

const saved = {
  theme: localStorage.getItem('sos-theme') || 'dark',
  lang:  localStorage.getItem('sos-lang')  || 'es',
};

export const useSettingsStore = create((set) => ({
  theme: saved.theme,
  lang:  saved.lang,

  setTheme: (theme) => {
    localStorage.setItem('sos-theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    set({ theme });
  },

  setLang: (lang) => {
    localStorage.setItem('sos-lang', lang);
    set({ lang });
  },
}));

// Aplicar tema guardado al cargar
document.documentElement.setAttribute('data-theme', saved.theme);
