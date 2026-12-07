const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const bookingRoutes = require('./routes/bookingRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const clientBookingRoutes = require('./routes/clientBookingRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const galleryRoutes = require('./routes/galleryRoutes');
const referralRoutes = require('./routes/referralRoutes');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const { requireAdminAuth } = require('./middleware/adminAuth');

const app = express();

// ---------- Core middleware ----------
const allowedOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin) || (process.env.NODE_ENV !== 'production' && allowedOrigins.length === 0)) return callback(null, true);
    return callback(new Error('Origin not allowed by CORS'));
  },
}));
// Gallery albums can contain several compressed images. Keep this below
// MongoDB's 16 MB document limit after base64 encoding.
app.use(express.json({ limit: '16mb' }));
app.use(express.urlencoded({ extended: true, limit: '32kb' }));
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// ---------- Health check ----------
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Photography Studio Admin API is running' });
});

app.get('/api/auth/session', requireAdminAuth, (req, res) => {
  res.json({ success: true, authenticated: true });
});

// ---------- Admin API routes ----------
// Everything here is namespaced under /api so that /api/client/* can be
// added later for the client portal without touching these routes.
app.use('/api/bookings', requireAdminAuth, bookingRoutes);
app.use('/api/dashboard', requireAdminAuth, dashboardRoutes);
app.use('/api/client/bookings', clientBookingRoutes);
app.use('/api/settings', requireAdminAuth, settingsRoutes);
app.use('/api/analytics', requireAdminAuth, analyticsRoutes);
app.use('/api/gallery', galleryRoutes);
app.use('/api/referrals', requireAdminAuth, referralRoutes);

// ---------- 404 + error handling (must be last) ----------
app.use(notFound);
app.use(errorHandler);

module.exports = app;
