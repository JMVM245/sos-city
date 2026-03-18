const express  = require('express');
const router   = express.Router();
const { v4: uuidv4 } = require('uuid');
const Doctor   = require('../models/Doctor');
const User     = require('../models/User');
const Reminder = require('../models/Reminder');
const { protect, requireRole } = require('../middleware/auth');
const { sendChatCodeEmail } = require('../services/emailService');

// GET /api/doctors/profile
router.get('/profile', protect, requireRole('medico'), async (req, res) => {
  res.json({ doctor: req.profile });
});

// GET /api/doctors/patients — lista de pacientes del médico
router.get('/patients', protect, requireRole('medico'), async (req, res) => {
  const doctor = await Doctor.findById(req.profile._id).populate('patients');
  res.json({ patients: doctor.patients });
});

// POST /api/doctors/patients/add — agregar paciente por email y enviar chatCode
router.post('/patients/add', protect, requireRole('medico'), async (req, res) => {
  const { patientEmail } = req.body;
  if (!patientEmail) return res.status(400).json({ error: 'Email requerido' });

  const patient = await User.findOne({ email: patientEmail.toLowerCase() });
  if (!patient) return res.status(404).json({ error: 'No se encontró ningún paciente con ese correo.' });

  const doctor = await Doctor.findById(req.profile._id);

  // Si ya está asignado
  if (doctor.patients.includes(patient._id)) {
    return res.status(400).json({ error: 'Este paciente ya está en tu lista.' });
  }

  // Generar chatCode único (6 caracteres)
  const chatCode = uuidv4().replace(/-/g, '').substring(0, 6).toUpperCase();

  // Asignar médico al paciente y guardar chatCode
  patient.assignedDoctorId = doctor._id;
  patient.chatCode         = chatCode;
  await patient.save();

  // Agregar paciente al médico
  doctor.patients.push(patient._id);
  await doctor.save();

  // Enviar email con el chatCode
  await sendChatCodeEmail(patient.email, patient.name, doctor.name, chatCode);

  res.json({
    success: true,
    patient: { id: patient._id, name: patient.name, email: patient.email, chatCode },
  });
});

// GET /api/doctors/patients/:patientId — detalle de un paciente
router.get('/patients/:patientId', protect, requireRole('medico'), async (req, res) => {
  const patient = await User.findById(req.params.patientId);
  if (!patient) return res.status(404).json({ error: 'Paciente no encontrado' });

  const reminders = await Reminder.find({ patientId: patient._id });
  res.json({ patient, reminders });
});

// POST /api/doctors/reminders — crear recordatorio para paciente
router.post('/reminders', protect, requireRole('medico'), async (req, res) => {
  const { patientId, type, title, dose, time, days, notes, motivationalMsg } = req.body;
  if (!patientId || !type || !title || !time) {
    return res.status(400).json({ error: 'Faltan campos requeridos' });
  }

  // Verificar que el paciente pertenece al médico
  const doctor = await Doctor.findById(req.profile._id);
  if (!doctor.patients.includes(patientId)) {
    return res.status(403).json({ error: 'Este paciente no está en tu lista' });
  }

  const reminder = await Reminder.create({
    patientId, doctorId: req.profile._id,
    type, title, dose: dose || '',
    time, days: days || [],
    notes: notes || '',
    motivationalMsg: motivationalMsg || '',
  });

  res.status(201).json({ reminder });
});

// DELETE /api/doctors/reminders/:id
router.delete('/reminders/:id', protect, requireRole('medico'), async (req, res) => {
  await Reminder.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});


// PUT /api/doctors/profile — actualizar perfil del médico
// Agrega esto antes de module.exports en doctors.js

router.put('/profile', protect, requireRole('medico'), async (req, res) => {
  const { name, specialty } = req.body;
  const updates = {};
  if (name)      updates.name      = name;
  if (specialty) updates.specialty = specialty;

  const doctor = await Doctor.findByIdAndUpdate(
    req.profile._id,
    updates,
    { new: true }
  );
  res.json({ doctor });
});

// GET /api/doctors/reminders/all — todos los recordatorios creados por el médico
router.get('/reminders/all', protect, requireRole('medico'), async (req, res) => {
  const reminders = await Reminder.find({ doctorId: req.profile._id })
    .populate('patientId', 'name email')
    .sort({ createdAt: -1 });
  res.json({ reminders });
});

module.exports = router;
