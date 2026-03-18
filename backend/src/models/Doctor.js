const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  firebaseUid: { type: String, required: true, unique: true },
  email:       { type: String, required: true, unique: true },
  name:        { type: String, required: true },
  role:        { type: String, default: 'medico' },
  photoURL:    { type: String, default: null },
  specialty:   { type: String, default: 'Médico General' },
  accessCode:  { type: String, required: true, unique: true }, // código generado por admin
  patients:    [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
}, { timestamps: true });

module.exports = mongoose.model('Doctor', doctorSchema);
