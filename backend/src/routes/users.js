const express  = require('express');
const router   = express.Router();
const User     = require('../models/User');
const { protect, requireRole } = require('../middleware/auth');

// GET /api/users/profile
router.get('/profile', protect, requireRole('paciente'), async (req, res) => {
  res.json({ user: req.profile });
});

// PUT /api/users/profile
router.put('/profile', protect, requireRole('paciente'), async (req, res) => {
  const allowed = ['name','phone','bloodType','sex','weight','height','conditions','allergies','emergencyContact'];
  const updates = {};
  allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });

  const user = await User.findOneAndUpdate(
    { firebaseUid: req.firebaseUid },
    updates,
    { new: true }
  );
  res.json({ user });
});

// POST /api/users/connect-chat
// El paciente ingresa su chatCode para conectarse con su médico
router.post('/connect-chat', protect, requireRole('paciente'), async (req, res) => {
  const { chatCode } = req.body;
  if (!chatCode) return res.status(400).json({ error: 'Código requerido' });

  // Buscar el doctor que generó este código
  const Doctor = require('../models/Doctor');
  const doctor = await Doctor.findOne({ 'patients': req.profile._id });
  
  // Verificar que el chatCode corresponda al usuario
  const user = await User.findOne({ _id: req.profile._id, chatCode: chatCode.toUpperCase() });
  if (!user) return res.status(400).json({ error: 'Código inválido o no corresponde a tu cuenta.' });

  res.json({ success: true, chatCode: user.chatCode, doctorId: user.assignedDoctorId });
});

// GET /api/users/reminders — recordatorios del paciente asignados por médico
router.get('/reminders', protect, requireRole('paciente'), async (req, res) => {
  const Reminder = require('../models/Reminder');
  const reminders = await Reminder.find({ patientId: req.profile._id, isActive: true }).sort({ createdAt: -1 });
  res.json({ reminders });
});

module.exports = router;
