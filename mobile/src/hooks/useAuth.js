import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../config/firebase';
import { useAuthStore } from '../store/authStore';
import api from '../config/api';

export function useAuth() {
  const { setUser, setProfile, setInitialized, clearAuth } = useAuthStore();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          const res = await api.get('/auth/me');
          setProfile(res.data.profile);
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
}
