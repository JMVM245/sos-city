# 🏥 S.O.S City — Guía completa de instalación

## Estructura del proyecto
```
sos-city/
├── backend/    ← API Node.js + MongoDB + Socket.io
├── web/        ← Panel médicos (React + Vite + Tailwind)
└── mobile/     ← App pacientes (Expo + React Native)
```

---

## PASO 1 — MongoDB Atlas

1. Ve a https://cloud.mongodb.com y crea cuenta gratis
2. Crea Cluster M0 Free Tier
3. Security > Database Access → Crea usuario con contraseña
4. Security > Network Access → Agrega 0.0.0.0/0
5. Database > Connect → Copia el Connection String:
   `mongodb+srv://usuario:password@cluster0.xxxxx.mongodb.net/soscity`

---

## PASO 2 — Firebase

1. Ve a https://console.firebase.google.com → proyecto fir-o-s-city
2. Authentication > Sign-in method → Habilita Google
3. Configuración del proyecto > Cuentas de servicio > Generar nueva clave privada
4. Descarga el JSON con las credenciales

---

## PASO 3 — Gmail para emails

1. Gmail > Seguridad > Verificación en dos pasos (activa)
2. Contraseñas de aplicación > Genera una para "Correo"
3. Guarda los 16 caracteres generados

---

## PASO 4 — Backend

```bash
cd sos-city/backend
cp .env.example .env
# Completa el .env con MongoDB URI, Firebase credentials, Gmail password
npm install
npm run dev
```

Verifica en http://localhost:4000 → debe responder con status OK

---

## PASO 5 — Web medicos

```bash
cd sos-city/web
cp .env.example .env
# Verifica VITE_API_URL=http://localhost:4000/api
npm install
npm run dev
```

Abre: http://localhost:5173

---

## PASO 6 — App Movil

1. Encuentra tu IP local: Windows CMD > ipconfig > IPv4 Address
2. Edita mobile/src/config/api.js → cambia la IP
3. Edita mobile/src/screens/chat/ChatScreen.js → cambia la IP

```bash
cd sos-city/mobile
npm install
npx expo start
```

---

## PASO 7 — Primer codigo de medico

1. Abre http://localhost:5173/admin
2. Clave: admin_sos_2024
3. Genera un codigo y envialo al medico por email

---

## Flujo completo

PACIENTE: Registrarse en la app (email o Google)
MEDICO: Ir a la web > registrarse con codigo de acceso
MEDICO: Dashboard > Agregar paciente por email
SISTEMA: Envia codigo de chat al paciente por correo
PACIENTE: Ingresa el codigo en la app > Chat tab
MEDICO: Puede chatear y asignar medicamentos/habitos

---

## Solucion de problemas

- "Cannot connect": Verifica IP en api.js y ChatScreen.js
- "Firebase token invalid": Revisa FIREBASE_PRIVATE_KEY en .env backend
- "MongoDB error": Verifica MONGODB_URI y Network Access en Atlas
