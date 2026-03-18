const express  = require('express');
const router   = express.Router();
const Reminder = require('../models/Reminder');
const { protect, requireRole } = require('../middleware/auth');

// GET /api/reminders — recordatorios del paciente logueado
router.get('/', protect, requireRole('paciente'), async (req, res) => {
  const reminders = await Reminder.find({ patientId: req.profile._id, isActive: true })
    .populate('doctorId', 'name specialty')
    .sort({ createdAt: -1 });
  res.json({ reminders });
});

module.exports = router;
