import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  user:        null,
  doctor:      null,
  initialized: false,
  setUser:        (user)        => set({ user }),
  setDoctor:      (doctor)      => set({ doctor }),
  setInitialized: (initialized) => set({ initialized }),
  clearAuth:      ()            => set({ user: null, doctor: null }),
}));
