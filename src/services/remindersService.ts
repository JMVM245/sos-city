import {
  collection, addDoc, updateDoc, deleteDoc, doc,
  getDocs, query, where, orderBy, serverTimestamp, setDoc
} from 'firebase/firestore';
import * as Notifications from 'expo-notifications';
import { db } from './firebase';
import { format } from 'date-fns';

export type ReminderType = 'medication' | 'meal' | 'habit';

export interface Reminder {
  id?:        string;
  userId:     string;
  type:       ReminderType;
  title:      string;
  subtitle?:  string;     // dosis, tipo de comida, categoría
  notes?:     string;
  schedule: {
    time:      string;    // "HH:mm"
    days:      string[];  // ['Mon','Tue',...] o ['daily']
    frequency: 'daily' | 'weekly' | 'custom';
  };
  isActive:         boolean;
  notificationId?:  string;
  motivationalMsg?: string;  // para hábitos
  createdAt?:       any;
}

// ── Solicitar permisos de notificaciones ──────────────────────────────────────
export async function requestNotificationPermissions(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

// ── Programar notificación local ──────────────────────────────────────────────
export async function scheduleReminderNotification(
  title: string,
  body: string,
  hour: number,
  minute: number,
  weekdays?: number[]  // 1=Dom, 2=Lun ... 7=Sáb
): Promise<string> {
  const trigger: any = weekdays && weekdays.length > 0
    ? { hour, minute, weekday: weekdays[0], repeats: true }
    : { hour, minute, repeats: true };

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      sound: true,
      priority: Notifications.AndroidNotificationPriority.HIGH,
    },
    trigger,
  });
  return id;
}

// ── Cancelar notificación ─────────────────────────────────────────────────────
export async function cancelReminderNotification(notificationId: string) {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}

// ── Crear recordatorio ────────────────────────────────────────────────────────
export async function createReminder(reminder: Reminder): Promise<string> {
  const [hourStr, minStr] = reminder.schedule.time.split(':');
  const hour   = parseInt(hourStr, 10);
  const minute = parseInt(minStr,  10);

  const bodyMap: Record<ReminderType, string> = {
    medication: `💊 Es hora de tomar: ${reminder.title}${reminder.subtitle ? ` — ${reminder.subtitle}` : ''}`,
    meal:       `🍽️ En 15 minutos: ${reminder.title}${reminder.notes ? ` — ${reminder.notes}` : ''}`,
    habit:      reminder.motivationalMsg ?? `✨ Recuerda tu hábito: ${reminder.title}`,
  };

  const notificationId = await scheduleReminderNotification(
    reminder.type === 'medication' ? '💊 Medicamento' :
    reminder.type === 'meal'       ? '🍽️ Comida'      : '✨ Hábito',
    bodyMap[reminder.type],
    hour,
    minute
  );

  const docRef = await addDoc(collection(db, 'reminders'), {
    ...reminder,
    notificationId,
    createdAt: serverTimestamp(),
  });

  return docRef.id;
}

// ── Obtener recordatorios del usuario ─────────────────────────────────────────
export async function getUserReminders(userId: string, type?: ReminderType): Promise<Reminder[]> {
  const constraints: any[] = [where('userId', '==', userId), orderBy('createdAt', 'asc')];
  if (type) constraints.push(where('type', '==', type));
  const q = query(collection(db, 'reminders'), ...constraints);
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Reminder));
}

// ── Actualizar recordatorio ───────────────────────────────────────────────────
export async function updateReminder(id: string, data: Partial<Reminder>) {
  // Si cambió el horario, re-programar notificación
  if (data.schedule?.time && data.notificationId) {
    await cancelReminderNotification(data.notificationId);
    const [h, m] = data.schedule.time.split(':').map(Number);
    const newNotifId = await scheduleReminderNotification(
      data.title ?? 'Recordatorio',
      `Recordatorio: ${data.title}`,
      h, m
    );
    data.notificationId = newNotifId;
  }
  await updateDoc(doc(db, 'reminders', id), { ...data, updatedAt: serverTimestamp() });
}

// ── Eliminar recordatorio ─────────────────────────────────────────────────────
export async function deleteReminder(id: string, notificationId?: string) {
  if (notificationId) await cancelReminderNotification(notificationId);
  await deleteDoc(doc(db, 'reminders', id));
}

// ── Marcar como completado ────────────────────────────────────────────────────
export async function markReminderComplete(userId: string, reminderId: string, skipped = false) {
  const today = format(new Date(), 'yyyy-MM-dd');
  const path  = `completions/${userId}/logs/${today}`;
  await setDoc(doc(db, path, reminderId), {
    completedAt: serverTimestamp(),
    skipped,
  });
}

// ── Obtener completados de hoy ────────────────────────────────────────────────
export async function getTodayCompletions(userId: string): Promise<string[]> {
  const today = format(new Date(), 'yyyy-MM-dd');
  const snap  = await getDocs(collection(db, `completions/${userId}/logs/${today}`));
  return snap.docs.map(d => d.id);
}
