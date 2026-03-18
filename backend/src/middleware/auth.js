const admin = require('../config/firebase');
const User   = require('../models/User');
const Doctor = require('../models/Doctor');

async function protect(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No autorizado' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = await admin.auth().verifyIdToken(token);
    req.firebaseUid = decoded.uid;
    req.email       = decoded.email;

    // Buscar en users o doctors
    let profile = await User.findOne({ firebaseUid: decoded.uid });
    if (!profile) profile = await Doctor.findOne({ firebaseUid: decoded.uid });
    req.profile = profile;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.profile || !roles.includes(req.profile.role)) {
      return res.status(403).json({ error: 'Acceso denegado' });
    }
    next();
  };
}

module.exports = { protect, requireRole };
