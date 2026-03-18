const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  firebaseUid:  { type: String, required: true, unique: true },
  email:        { type: String, required: true, unique: true },
  name:         { type: String, required: true },
  role:         { type: String, enum: ['paciente'], default: 'paciente' },
  photoURL:     { type: String, default: null },

  // Datos médicos
  phone:        { type: String, default: '' },
  bloodType:    { type: String, default: '' },
  sex:          { type: String, default: '' },
  weight:       { type: Number, default: null },
  height:       { type: Number, default: null },
  conditions:   [{ type: String }],
  allergies:    [{ type: String }],

  // Contacto de emergencia
  emergencyContact: {
    name:     { type: String, default: '' },
    relation: { type: String, default: '' },
    phone:    { type: String, default: '' },
  },

  // Relación con médico
  assignedDoctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', default: null },
  chatCode:         { type: String, default: null }, // código de chat asignado por médico

}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
