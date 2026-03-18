const mongoose = require('mongoose');

const adminCodeSchema = new mongoose.Schema({
  code:      { type: String, required: true, unique: true },
  used:      { type: Boolean, default: false },
  usedBy:    { type: String, default: null },  // email del médico que lo usó
  usedAt:    { type: Date,   default: null },
  createdBy: { type: String, default: 'admin' },
}, { timestamps: true });

module.exports = mongoose.model('AdminCode', adminCodeSchema);
