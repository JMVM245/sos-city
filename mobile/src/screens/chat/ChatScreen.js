import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  FlatList, StyleSheet, KeyboardAvoidingView,
  Platform, ActivityIndicator, Alert,
} from 'react-native';
import { io } from 'socket.io-client';
import { auth } from '../../config/firebase';
import { useAuthStore } from '../../store/authStore';
import api from '../../config/api';
import { COLORS, FONTS, SPACING, RADIUS } from '../../utils/theme';

const SOCKET_URL = 'http://10.2.93.218:4000';// cambia por tu IP

let socket;

export default function ChatScreen() {
  const { profile, setProfile } = useAuthStore();
  const [messages,  setMessages]  = useState([]);
  const [text,      setText]      = useState('');
  const [loading,   setLoading]   = useState(true);
  const [connected, setConnected] = useState(false);
  const [typing,    setTyping]    = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [linking,   setLinking]   = useState(false);
  const flatRef = useRef(null);

  const chatCode = profile?.chatCode;

  useEffect(() => {
    if (!chatCode) { setLoading(false); return; }
    initChat();
    return () => { socket?.disconnect(); };
  }, [chatCode]);

  async function initChat() {
    try {
      const res = await api.get(`/chat/${chatCode}/messages`);
      setMessages(res.data.messages || []);
    } catch {}

    socket = io(SOCKET_URL);
    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.emit('join_chat', { chatCode, userId: auth.currentUser?.uid, userName: profile?.name });
    socket.on('new_message', msg => setMessages(prev => [...prev, msg]));
    socket.on('user_typing',      () => setTyping(true));
    socket.on('user_stop_typing', () => setTyping(false));
    setLoading(false);
  }

  async function linkCode() {
    if (!codeInput.trim()) return;
    setLinking(true);
    try {
      const res = await api.post('/users/connect-chat', { chatCode: codeInput.trim().toUpperCase() });
      // Recargar perfil
      const me = await api.get('/auth/me');
      setProfile(me.data.profile);
      Alert.alert('✅ Conectado', 'Te has conectado con tu médico exitosamente.');
    } catch (e) {
      Alert.alert('Error', e.response?.data?.error || 'Código inválido');
    } finally { setLinking(false); }
  }

  function sendMessage() {
    if (!text.trim() || !socket) return;
    socket.emit('send_message', {
      chatCode,
      senderId:   auth.currentUser?.uid,
      senderName: profile?.name,
      senderRole: 'paciente',
      text:       text.trim(),
    });
    setText('');
    socket.emit('stop_typing', { chatCode });
  }

  function handleTyping(val) {
    setText(val);
    if (socket) {
      if (val) socket.emit('typing', { chatCode, userName: profile?.name });
      else socket.emit('stop_typing', { chatCode });
    }
  }

  function formatTime(ts) {
    const d = new Date(ts);
    return `${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}`;
  }

  // Si no tiene chatCode → pantalla para ingresar código
  if (!chatCode) {
    return (
      <View style={styles.linkContainer}>
        <Text style={{ fontSize: 48, textAlign: 'center' }}>💬</Text>
        <Text style={styles.linkTitle}>Conecta con tu médico</Text>
        <Text style={styles.linkSub}>Tu médico te envió un código de 6 caracteres al correo. Ingrésalo aquí.</Text>
        <TextInput
          value={codeInput}
          onChangeText={t => setCodeInput(t.toUpperCase())}
          placeholder="Ej: AB12CD"
          autoCapitalize="characters"
          maxLength={6}
          style={styles.codeInput}
        />
        <TouchableOpacity style={styles.linkBtn} onPress={linkCode} disabled={linking || codeInput.length < 6}>
          {linking ? <ActivityIndicator color="#fff" /> : <Text style={styles.linkBtnText}>Conectar</Text>}
        </TouchableOpacity>
      </View>
    );
  }

  if (loading) return <ActivityIndicator style={{ flex: 1 }} color={COLORS.primary} />;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerDot(connected)} />
        <View>
          <Text style={styles.headerTitle}>Chat con tu médico</Text>
          <Text style={styles.headerSub}>{connected ? 'En línea' : 'Conectando...'} · Código: {chatCode}</Text>
        </View>
      </View>

      {/* Mensajes */}
      <FlatList
        ref={flatRef}
        data={messages}
        keyExtractor={(_, i) => i.toString()}
        contentContainerStyle={{ padding: SPACING.md, paddingBottom: 20 }}
        onContentSizeChange={() => flatRef.current?.scrollToEnd({ animated: true })}
        ListEmptyComponent={<Text style={{ textAlign: 'center', color: COLORS.textLight, marginTop: 40 }}>Inicia la conversación 👋</Text>}
        renderItem={({ item }) => {
          const isMe = item.senderRole === 'paciente';
          return (
            <View style={[styles.msgRow, isMe && { justifyContent: 'flex-end' }]}>
              <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleThem]}>
                {!isMe && <Text style={styles.senderName}>{item.senderName}</Text>}
                <Text style={[styles.msgText, isMe && { color: '#fff' }]}>{item.text}</Text>
                <Text style={[styles.msgTime, isMe && { color: 'rgba(255,255,255,0.7)' }]}>{formatTime(item.createdAt)}</Text>
              </View>
            </View>
          );
        }}
      />
      {typing && <Text style={styles.typingText}>Médico escribiendo...</Text>}

      {/* Input */}
      <View style={styles.inputRow}>
        <TextInput
          value={text}
          onChangeText={handleTyping}
          placeholder="Escribe un mensaje..."
          style={styles.input}
          maxLength={500}
          multiline
        />
        <TouchableOpacity style={styles.sendBtn} onPress={sendMessage} disabled={!text.trim()}>
          <Text style={{ color: '#fff', ...FONTS.bold }}>➤</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  linkContainer: { flex: 1, backgroundColor: COLORS.background, justifyContent: 'center', alignItems: 'center', padding: SPACING.xl },
  linkTitle:     { fontSize: 22, ...FONTS.bold, color: COLORS.textDark, marginTop: SPACING.md, textAlign: 'center' },
  linkSub:       { fontSize: 14, color: COLORS.textMid, textAlign: 'center', marginTop: SPACING.sm, lineHeight: 22 },
  codeInput:     { backgroundColor: '#fff', borderWidth: 2, borderColor: COLORS.primary, borderRadius: RADIUS.md, paddingHorizontal: SPACING.lg, paddingVertical: 16, fontSize: 28, fontWeight: '900', letterSpacing: 10, textAlign: 'center', marginTop: SPACING.xl, width: '80%' },
  linkBtn:       { backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, paddingVertical: 16, paddingHorizontal: 40, marginTop: SPACING.lg },
  linkBtnText:   { color: '#fff', ...FONTS.bold, fontSize: 16 },
  header:        { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, backgroundColor: COLORS.primary, padding: SPACING.lg, paddingTop: 56, paddingBottom: SPACING.md },
  headerDot:     (c) => ({ width: 10, height: 10, borderRadius: 5, backgroundColor: c ? '#69F0AE' : '#FFA726' }),
  headerTitle:   { fontSize: 16, ...FONTS.bold, color: '#fff' },
  headerSub:     { fontSize: 12, color: 'rgba(255,255,255,0.7)' },
  msgRow:        { flexDirection: 'row', marginVertical: 4 },
  bubble:        { maxWidth: '75%', padding: SPACING.md, borderRadius: RADIUS.lg },
  bubbleMe:      { backgroundColor: COLORS.primary, borderBottomRightRadius: 4 },
  bubbleThem:    { backgroundColor: '#fff', borderBottomLeftRadius: 4, borderWidth: 1, borderColor: COLORS.border },
  senderName:    { fontSize: 11, ...FONTS.semibold, color: COLORS.primary, marginBottom: 4 },
  msgText:       { fontSize: 15, color: COLORS.textDark, lineHeight: 22 },
  msgTime:       { fontSize: 11, color: COLORS.textLight, marginTop: 4, textAlign: 'right' },
  typingText:    { fontSize: 12, color: COLORS.textMid, paddingHorizontal: SPACING.lg, paddingBottom: SPACING.sm, fontStyle: 'italic' },
  inputRow:      { flexDirection: 'row', padding: SPACING.md, gap: SPACING.sm, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: COLORS.border },
  input:         { flex: 1, backgroundColor: COLORS.background, borderRadius: RADIUS.xl, paddingHorizontal: SPACING.md, paddingVertical: 10, fontSize: 15, maxHeight: 100 },
  sendBtn:       { backgroundColor: COLORS.primary, width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
});
