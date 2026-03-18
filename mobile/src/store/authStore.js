import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  user:        null,
  profile:     null,
  initialized: false,
  setUser:        (user)        => set({ user }),
  setProfile:     (profile)     => set({ profile }),
  setInitialized: (initialized) => set({ initialized }),
  clearAuth:      ()            => set({ user: null, profile: null }),
}));
