import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../services/firebase';
import { getUserProfile } from '../services/authService';
import { useAuthStore } from '../store/authStore';

export function useAuth() {
  const { user, profile, isLoading, initialized, setUser, setProfile, setInitialized } = useAuthStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        const profileData = await getUserProfile(firebaseUser.uid);
        setProfile(profileData as any);
      } else {
        setProfile(null);
      }
      setInitialized(true);
    });
    return unsubscribe;
  }, []);

  return { user, profile, isLoading, initialized };
}
