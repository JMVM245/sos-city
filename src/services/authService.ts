import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  User,
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebase';

// ── Mensajes de error en español ─────────────────────────────────────────────
export const AUTH_ERRORS: Record<string, string> = {
  'auth/user-not-found':       'No existe una cuenta con este correo.',
  'auth/wrong-password':        'Contraseña incorrecta. Inténtalo de nuevo.',
  'auth/invalid-email':         'El formato del correo no es válido.',
  'auth/email-already-in-use':  'Ya existe una cuenta con este correo.',
  'auth/weak-password':         'La contraseña debe tener al menos 6 caracteres.',
  'auth/too-many-requests':     'Demasiados intentos. Espera unos minutos.',
  'auth/network-request-failed':'Sin conexión. Verifica tu internet.',
  'auth/user-disabled':         'Esta cuenta ha sido deshabilitada.',
  'auth/invalid-credential':    'Correo o contraseña incorrectos.',
};

export function getAuthErrorMessage(code: string): string {
  return AUTH_ERRORS[code] ?? 'Ocurrió un error inesperado. Intenta de nuevo.';
}

// ── Registro ──────────────────────────────────────────────────────────────────
export async function registerUser(name: string, email: string, password: string) {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  const user = credential.user;

  // Actualizar nombre en Firebase Auth
  await updateProfile(user, { displayName: name });

  // Crear documento del usuario en Firestore
  await setDoc(doc(db, 'users', user.uid), {
    uid:              user.uid,
    displayName:      name,
    email:            email,
    photoURL:         null,
    phone:            '',
    birthDate:        null,
    sex:              '',
    bloodType:        '',
    weight:           null,
    height:           null,
    conditions:       [],
    allergies:        [],
    medications:      [],
    emergencyContact: { name: '', relation: '', phone: '' },
    doctor:           { name: '', phone: '' },
    insurance:        { company: '', policyNumber: '' },
    onboardingComplete: false,
    createdAt:        serverTimestamp(),
    updatedAt:        serverTimestamp(),
  });

  // Enviar email de verificación
  await sendEmailVerification(user);

  return user;
}

// ── Login ─────────────────────────────────────────────────────────────────────
export async function loginUser(email: string, password: string): Promise<User> {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
}

// ── Cerrar sesión ─────────────────────────────────────────────────────────────
export async function logoutUser() {
  await signOut(auth);
}

// ── Recuperar contraseña ──────────────────────────────────────────────────────
export async function resetPassword(email: string) {
  await sendPasswordResetEmail(auth, email);
}

// ── Obtener perfil del usuario ────────────────────────────────────────────────
export async function getUserProfile(uid: string) {
  const docRef = doc(db, 'users', uid);
  const snap = await getDoc(docRef);
  if (snap.exists()) return snap.data();
  return null;
}

// ── Actualizar perfil ─────────────────────────────────────────────────────────
export async function updateUserProfile(uid: string, data: Record<string, any>) {
  const docRef = doc(db, 'users', uid);
  await updateDoc(docRef, { ...data, updatedAt: serverTimestamp() });
}
