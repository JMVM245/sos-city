const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  chatCode:   { type: String, required: true, index: true },
  senderId:   { type: String, required: true },   // firebaseUid
  senderName: { type: String, required: true },
  senderRole: { type: String, enum: ['paciente', 'medico'], required: true },
  text:       { type: String, required: true },
  read:       { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Message', messageSchema);
