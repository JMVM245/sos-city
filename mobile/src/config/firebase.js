import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence, GoogleAuthProvider } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
 
const firebaseConfig = {
  apiKey:            'AIzaSyDd_5yvu8t7FAI-6HiZoQgQ581sOF0lugM',
  authDomain:        'fir-o-s-city.firebaseapp.com',
  projectId:         'fir-o-s-city',
  storageBucket:     'fir-o-s-city.firebasestorage.app',
  messagingSenderId: '308674383218',
  appId:             '1:308674383218:web:4183977ec90140cfa7e1eb',
};
 
const app = initializeApp(firebaseConfig);
 
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});
 
export const googleProvider = new GoogleAuthProvider();
export default app;
