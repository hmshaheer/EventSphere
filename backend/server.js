const http = require('http');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const { Server } = require('socket.io');
const path = require('path');

// Load environment variables reliably from backend/.env or cwd/.env
dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config();

// Database Connection
const connectDB = require('./config/db');
const { ensureDB, getLastDbError } = require('./config/db');
const { isEmailConfigured } = require('./utils/sendEmail');
connectDB();

// Route Handlers
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const expoRoutes = require('./routes/expoRoutes');
const exhibitorRoutes = require('./routes/exhibitorRoutes');
const boothRoutes = require('./routes/boothRoutes');
const scheduleRoutes = require('./routes/scheduleRoutes');
const sessionRoutes = require('./routes/sessionRoutes');
const registrationRoutes = require('./routes/registrationRoutes');
const eventRegistrationRoutes = require('./routes/eventRegistrationRoutes');
const companyRoutes = require('./routes/companyRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const productRoutes = require('./routes/productRoutes');
const publicRoutes = require('./routes/publicRoutes');

// Middleware
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const { rateLimit, securityHeaders } = require('./middleware/securityMiddleware');
const { initSocket } = require('./socket/socketHandler');

const app = express();
const server = http.createServer(app);

// Initialize Socket.IO
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  },
});
initSocket(io);

// Enable Cross-Origin Resource Sharing
app.use(securityHeaders);
app.disable('x-powered-by');
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);

// Body Parsers
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// Every API call first makes sure MongoDB is connected (retries after a failed cold start)
app.use('/api', ensureDB);

// Health check endpoint
app.get('/api/health', (req, res) => {
  const dbState = ['disconnected', 'connected', 'connecting', 'disconnecting'][mongoose.connection.readyState] || 'unknown';
  res.status(200).json({
    status: 'ok',
    // 1 = connected to MongoDB Atlas. Anything else means the database is NOT connected.
    database: dbState,
    ...(dbState !== 'connected' && getLastDbError() ? { databaseError: String(getLastDbError()).slice(0, 140) } : {}),
    email: isEmailConfigured() ? 'configured' : 'not-configured',
    service: 'EventSphere Management API',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// Mount API routes
app.use('/api/auth', rateLimit({ max: 80 }));
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/expos', expoRoutes);
app.use('/api/exhibitors', exhibitorRoutes);

// Public, read-only platform counts for the landing page
app.use('/api/public', publicRoutes);

// FIXED: /api/booths ki jagah /api kar diya hai taake /api/admin/booths match ho sakay
app.use('/api', boothRoutes);

app.use('/api/schedules', scheduleRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/event-registrations', eventRegistrationRoutes);
app.use('/api/products', productRoutes);


// Root route
app.get('/', (req, res) => {
  res.send('EventSphere API is running smoothly.');
});

// Centralized Error Handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[EventSphere API] Server listening in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

module.exports = app;