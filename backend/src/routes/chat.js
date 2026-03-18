const express  = require('express');
const router   = express.Router();
const Message  = require('../models/Message');
const User     = require('../models/User');
const { protect } = require('../middleware/auth');

// GET /api/chat/:chatCode/messages — historial de mensajes
router.get('/:chatCode/messages', protect, async (req, res) => {
  const { chatCode } = req.params;

  // Verificar acceso: paciente con ese chatCode o médico con ese paciente
  const isPatient = req.profile?.role === 'paciente' && req.profile?.chatCode === chatCode;
  const isDoctor  = req.profile?.role === 'medico';
  if (!isPatient && !isDoctor) {
    return res.status(403).json({ error: 'Acceso denegado a este chat' });
  }

  const messages = await Message.find({ chatCode }).sort({ createdAt: 1 }).limit(100);
  res.json({ messages });
});

// POST /api/chat/:chatCode/messages — enviar mensaje (REST fallback)
router.post('/:chatCode/messages', protect, async (req, res) => {
  const { chatCode } = req.params;
  const { text }     = req.body;
  if (!text?.trim()) return res.status(400).json({ error: 'Mensaje vacío' });

  const message = await Message.create({
    chatCode,
    senderId:   req.firebaseUid,
    senderName: req.profile?.name || 'Usuario',
    senderRole: req.profile?.role,
    text:       text.trim(),
  });

  res.status(201).json({ message });
});

module.exports = router;
