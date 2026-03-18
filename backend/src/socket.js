const Message = require('./models/Message');

function setupSocket(io) {
  io.on('connection', (socket) => {
    console.log('🔌 Socket connected:', socket.id);

    // Unirse a una sala de chat por chatCode
    socket.on('join_chat', ({ chatCode, userId, userName }) => {
      socket.join(chatCode);
      socket.data.chatCode = chatCode;
      socket.data.userId   = userId;
      socket.data.userName = userName;
      console.log(`👤 ${userName} joined chat: ${chatCode}`);
    });

    // Enviar mensaje
    socket.on('send_message', async ({ chatCode, senderId, senderName, senderRole, text }) => {
      if (!text?.trim() || !chatCode) return;

      // Guardar en MongoDB
      const message = await Message.create({
        chatCode,
        senderId,
        senderName,
        senderRole,
        text: text.trim(),
      });

      // Emitir a todos en la sala
      io.to(chatCode).emit('new_message', {
        id:         message._id,
        chatCode,
        senderId,
        senderName,
        senderRole,
        text:       message.text,
        createdAt:  message.createdAt,
      });
    });

    // Indicador "escribiendo..."
    socket.on('typing', ({ chatCode, userName }) => {
      socket.to(chatCode).emit('user_typing', { userName });
    });

    socket.on('stop_typing', ({ chatCode }) => {
      socket.to(chatCode).emit('user_stop_typing');
    });

    socket.on('disconnect', () => {
      console.log('🔌 Socket disconnected:', socket.id);
    });
  });
}

module.exports = { setupSocket };
