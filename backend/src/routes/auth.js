const express = require('express');
const router  = express.Router();
const admin   = require('../config/firebase');
const User    = require('../models/User');
const Doctor  = require('../models/Doctor');
const AdminCode = require('../models/AdminCode');
const { protect } = require('../middleware/auth');

// POST /api/auth/register/patient
// Registro de paciente con Firebase token (Google o email)
router.post('/register/patient', async (req, res) => {
  const { firebaseToken, name } = req.body;
  const decoded = await admin.auth().verifyIdToken(firebaseToken);

  let user = await User.findOne({ firebaseUid: decoded.uid });
  if (user) return res.json({ user, isNew: false });

  user = await User.create({
    firebaseUid: decoded.uid,
    email:       decoded.email,
    name:        name || decoded.name || decoded.email.split('@')[0],
    photoURL:    decoded.picture || null,
    role:        'paciente',
  });

  res.status(201).json({ user, isNew: true });
});

// POST /api/auth/register/doctor
// Registro de médico — requiere accessCode válido
router.post('/register/doctor', async (req, res) => {
  const { firebaseToken, name, specialty, accessCode } = req.body;

  // Verificar código
  const code = await AdminCode.findOne({ code: accessCode.toUpperCase(), used: false });
  if (!code) return res.status(400).json({ error: 'Código de acceso inválido o ya usado.' });

  const decoded = await admin.auth().verifyIdToken(firebaseToken);

  let doctor = await Doctor.findOne({ firebaseUid: decoded.uid });
  if (doctor) return res.json({ doctor, isNew: false });

  doctor = await Doctor.create({
    firebaseUid: decoded.uid,
    email:       decoded.email,
    name:        name || decoded.name || decoded.email.split('@')[0],
    photoURL:    decoded.picture || null,
    specialty:   specialty || 'Médico General',
    accessCode:  accessCode.toUpperCase(),
  });

  // Marcar código como usado
  code.used   = true;
  code.usedBy = decoded.email;
  code.usedAt = new Date();
  await code.save();

  res.status(201).json({ doctor, isNew: true });
});

// GET /api/auth/me — perfil del usuario autenticado
router.get('/me', protect, async (req, res) => {
  res.json({ profile: req.profile });
});

module.exports = router;
