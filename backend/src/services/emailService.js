const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

async function sendChatCodeEmail(to, patientName, doctorName, chatCode) {
  await transporter.sendMail({
    from: `"S.O.S City" <${process.env.EMAIL_USER}>`,
    to,
    subject: '🏥 Tu médico te ha asignado un código de chat',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 24px; background: #f4f5fa; border-radius: 12px;">
        <div style="background: #5C6BC0; padding: 20px; border-radius: 10px; text-align: center; margin-bottom: 24px;">
          <h1 style="color: white; margin: 0; font-size: 24px;">🏥 S.O.S City</h1>
        </div>
        <h2 style="color: #1A1D3A;">Hola, ${patientName} 👋</h2>
        <p style="color: #6B6F9A;">El Dr./Dra. <strong>${doctorName}</strong> te ha asignado como paciente y quiere comunicarse contigo.</p>
        <p style="color: #6B6F9A;">Ingresa este código en la app <strong>S.O.S City</strong> para conectar con tu médico:</p>
        <div style="background: white; border: 2px dashed #5C6BC0; border-radius: 12px; padding: 24px; text-align: center; margin: 24px 0;">
          <p style="font-size: 36px; font-weight: 900; color: #5C6BC0; margin: 0; letter-spacing: 8px;">${chatCode}</p>
        </div>
        <p style="color: #9FA8DA; font-size: 13px;">Este código es personal. No lo compartas con nadie más.</p>
        <div style="background: #E8EAF6; border-radius: 8px; padding: 12px; margin-top: 16px;">
          <p style="color: #3949AB; font-size: 13px; margin: 0;">📱 Abre la app → Ve a "Chat" → Ingresa el código</p>
        </div>
      </div>
    `,
  });
}

async function sendDoctorAccessCode(to, doctorName, accessCode) {
  await transporter.sendMail({
    from: `"S.O.S City Admin" <${process.env.EMAIL_USER}>`,
    to,
    subject: '🩺 Tu código de acceso médico - S.O.S City',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 24px; background: #f4f5fa; border-radius: 12px;">
        <div style="background: #43A047; padding: 20px; border-radius: 10px; text-align: center; margin-bottom: 24px;">
          <h1 style="color: white; margin: 0; font-size: 24px;">🩺 S.O.S City — Acceso Médico</h1>
        </div>
        <h2 style="color: #1A1D3A;">Bienvenido/a, Dr./Dra. ${doctorName}</h2>
        <p style="color: #6B6F9A;">Has sido registrado como médico en la plataforma S.O.S City. Usa el siguiente código para crear tu cuenta:</p>
        <div style="background: white; border: 2px dashed #43A047; border-radius: 12px; padding: 24px; text-align: center; margin: 24px 0;">
          <p style="font-size: 32px; font-weight: 900; color: #43A047; margin: 0; letter-spacing: 6px;">${accessCode}</p>
        </div>
        <p style="color: #9FA8DA; font-size: 13px;">Ingresa en: <a href="${process.env.WEB_URL}/register" style="color: #43A047;">${process.env.WEB_URL}/register</a></p>
      </div>
    `,
  });
}

module.exports = { sendChatCodeEmail, sendDoctorAccessCode };
