const express   = require('express');
const router    = express.Router();
const { v4: uuidv4 } = require('uuid');
const AdminCode = require('../models/AdminCode');
const User      = require('../models/User');
const Doctor    = require('../models/Doctor');
const { sendDoctorAccessCode } = require('../services/emailService');

// Firebase Admin para enviar reset de password
const admin = require('../config/firebase');

// Middleware admin
function adminOnly(req, res, next) {
  const secret = req.headers['x-admin-secret'];
  if (secret !== process.env.ADMIN_SECRET) {
    return res.status(403).json({ error: 'Acceso denegado' });
  }
  next();
}

// POST /api/admin/codes/generate
router.post('/codes/generate', adminOnly, async (req, res) => {
  const { email, doctorName, count = 1 } = req.body;
  const codes = [];

  for (let i = 0; i < Math.min(count, 10); i++) {
    const code = uuidv4().replace(/-/g, '').substring(0, 8).toUpperCase();
    const adminCode = await AdminCode.create({ code, createdBy: 'admin' });
    codes.push(adminCode);
  }

  if (email && doctorName && codes.length > 0) {
    await sendDoctorAccessCode(email, doctorName, codes[0].code);
  }

  res.status(201).json({ codes });
});

// GET /api/admin/codes
router.get('/codes', adminOnly, async (req, res) => {
  const codes = await AdminCode.find().sort({ createdAt: -1 });
  res.json({ codes });
});

// DELETE /api/admin/codes/:id — eliminar código
router.delete('/codes/:id', adminOnly, async (req, res) => {
  const code = await AdminCode.findById(req.params.id);
  if (!code) return res.status(404).json({ error: 'Código no encontrado' });
  if (code.used) return res.status(400).json({ error: 'No se puede eliminar un código ya utilizado' });
  await AdminCode.findByIdAndDelete(req.params.id);
  res.json({ message: 'Código eliminado' });
});

// POST /api/admin/reset-password — enviar reset de contraseña a un usuario o médico
router.post('/reset-password', adminOnly, async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email requerido' });

  try {
    // Verificar que el email exista en Firebase
    const user = await admin.auth().getUserByEmail(email);
    if (!user) return res.status(404).json({ error: 'No se encontró una cuenta con ese correo' });

    // Generar link de reset
    const link = await admin.auth().generatePasswordResetLink(email);

    // Enviar por email usando nodemailer
    const nodemailer = require('nodemailer');
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    });

    await transporter.sendMail({
      from: `"S.O.S City" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Restablecer contraseña — S.O.S City',
      html: `
        <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px;background:#f9fafb;border-radius:12px">
          <div style="text-align:center;margin-bottom:24px">
            <div style="width:56px;height:56px;background:#dc2626;border-radius:12px;display:inline-flex;align-items:center;justify-content:center;font-size:24px">🩺</div>
            <h1 style="color:#111827;font-size:20px;margin:12px 0 4px">S.O.S City</h1>
            <p style="color:#6b7280;font-size:13px">Restablecimiento de contraseña</p>
          </div>
          <p style="color:#374151;font-size:14px;line-height:1.6">Hemos recibido una solicitud para restablecer la contraseña de tu cuenta <strong>${email}</strong>.</p>
          <div style="text-align:center;margin:28px 0">
            <a href="${link}" style="background:#dc2626;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:700;font-size:14px">
              Restablecer contraseña
            </a>
          </div>
          <p style="color:#9ca3af;font-size:12px;text-align:center">Si no solicitaste esto, puedes ignorar este correo.</p>
        </div>
      `,
    });

    res.json({ message: `Correo de restablecimiento enviado a ${email}` });
  } catch (e) {
    if (e.code === 'auth/user-not-found') {
      return res.status(404).json({ error: 'No se encontró una cuenta con ese correo' });
    }
    res.status(500).json({ error: e.message });
  }
});

// GET /api/admin/users
router.get('/users', adminOnly, async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json({ users, total: users.length });
});

// GET /api/admin/doctors
router.get('/doctors', adminOnly, async (req, res) => {
  const doctors = await Doctor.find().populate('patients', 'name email').sort({ createdAt: -1 });
  res.json({ doctors, total: doctors.length });
});

// GET /api/admin/stats
router.get('/stats', adminOnly, async (req, res) => {
  const [totalUsers, totalDoctors, totalCodes, usedCodes] = await Promise.all([
    User.countDocuments(),
    Doctor.countDocuments(),
    AdminCode.countDocuments(),
    AdminCode.countDocuments({ used: true }),
  ]);
  res.json({ totalUsers, totalDoctors, totalCodes, usedCodes, availableCodes: totalCodes - usedCodes });
});

module.exports = router;
