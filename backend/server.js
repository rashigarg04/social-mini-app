const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const { connectDB, getDBStatus } = require('./config/db');
const { configureCloudinary, isCloudinaryConfigured } = require('./config/cloudinary');
const authRoutes = require('./routes/authRoutes');
const postRoutes = require('./routes/postRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();
const PORT = process.env.PORT || 5000;

// Parse allowed origins from CLIENT_URL (supports comma-separated list)
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (curl, Postman, mobile apps)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} is not allowed by CORS policy.`));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// Health check endpoint
app.get('/api/health', (_req, res) => {
  const dbStatus = getDBStatus();
  const isHealthy = dbStatus === 'connected';

  res.status(isHealthy ? 200 : 503).json({
    success: isHealthy,
    status: isHealthy ? 'ok' : 'degraded',
    server: 'running',
    database: dbStatus,
    cloudinary: isCloudinaryConfigured() ? 'configured' : 'not_configured',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// Root route
app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'PulseSocial Mini Social Post API is running.',
    health: '/api/health',
  });
});

// Fail fast with a clear message if MongoDB is not connected
const requireDB = (_req, res, next) => {
  if (getDBStatus() !== 'connected') {
    return res.status(503).json({
      success: false,
      message:
        'Database is not connected. Please create backend/.env with a valid MONGODB_URI and restart the backend server.',
    });
  }
  next();
};

// API Routes
app.use('/api/auth', requireDB, authRoutes);
app.use('/api/posts', requireDB, postRoutes);

// 404 & Error Handling
app.use(notFound);
app.use(errorHandler);

const startServer = async () => {
  configureCloudinary();

  if (process.env.MONGODB_URI) {
    try {
      await connectDB();
    } catch (err) {
      console.error('MongoDB connection failed:', err.message);
      if (process.env.NODE_ENV === 'production') {
        process.exit(1);
      }
    }
  } else {
    console.warn('MONGODB_URI is not set. Server started without a database connection.');
  }

  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
  });
};

if (require.main === module) {
  startServer();
}

module.exports = app;
