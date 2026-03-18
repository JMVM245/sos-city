import { create } from 'zustand';
import { User } from 'firebase/auth';

interface UserProfile {
  uid:              string;
  displayName:      string;
  email:            string;
  photoURL:         string | null;
  phone:            string;
  birthDate:        any;
  sex:              string;
  bloodType:        string;
  weight:           number | null;
  height:           number | null;
  conditions:       string[];
  allergies:        string[];
  medications:      string[];
  emergencyContact: { name: string; relation: string; phone: string };
  doctor:           { name: string; phone: string };
  insurance:        { company: string; policyNumber: string };
  onboardingComplete: boolean;
}

interface AuthState {
  user:        User | null;
  profile:     UserProfile | null;
  isLoading:   boolean;
  initialized: boolean;

  setUser:        (user: User | null) => void;
  setProfile:     (profile: UserProfile | null) => void;
  setLoading:     (loading: boolean) => void;
  setInitialized: (v: boolean) => void;
  clearAuth:      () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user:        null,
  profile:     null,
  isLoading:   false,
  initialized: false,

  setUser:        (user)        => set({ user }),
  setProfile:     (profile)     => set({ profile }),
  setLoading:     (isLoading)   => set({ isLoading }),
  setInitialized: (initialized) => set({ initialized }),
  clearAuth:      ()            => set({ user: null, profile: null }),
}));
