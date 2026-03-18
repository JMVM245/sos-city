require('dotenv').config();
require('express-async-errors');

const express    = require('express');
const http       = require('http');
const { Server } = require('socket.io');
const cors       = require('cors');
const connectDB  = require('./config/db');

// Rutas
const authRoutes      = require('./routes/auth');
const userRoutes      = require('./routes/users');
const doctorRoutes    = require('./routes/doctors');
const reminderRoutes  = require('./routes/reminders');
const chatRoutes      = require('./routes/chat');
const adminRoutes     = require('./routes/admin');

const { errorHandler } = require('./middleware/errorHandler');
const { setupSocket }  = require('./socket');

const app    = express();
const server = http.createServer(app);
const io     = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

// Middleware
app.use(cors({ origin: '*' }));
app.use(express.json());

// Rutas
app.use('/api/auth',      authRoutes);
app.use('/api/users',     userRoutes);
app.use('/api/doctors',   doctorRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/chat',      chatRoutes);
app.use('/api/admin',     adminRoutes);

app.get('/', (req, res) => res.json({ status: 'S.O.S City API running 🚀' }));

// Socket.io
setupSocket(io);

// Error handler
app.use(errorHandler);

// Iniciar
const PORT = process.env.PORT || 4000;
connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT}`);
  });
});
