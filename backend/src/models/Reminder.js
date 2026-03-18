const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User',   required: true },
  doctorId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  type:      { type: String, enum: ['medication', 'habit', 'meal'], required: true },
  title:     { type: String, required: true },
  dose:      { type: String, default: '' },      // solo medicamentos
  time:      { type: String, required: true },   // "08:00"
  days:      [{ type: String }],                 // ["lunes","martes",...] vacío = todos
  notes:     { type: String, default: '' },
  motivationalMsg: { type: String, default: '' },
  isActive:  { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Reminder', reminderSchema);
