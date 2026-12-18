const path = require('path');
const fs = require('fs');
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const authRouter = require('./routes/auth');

// Load env vars regardless of current working directory
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();

// Trust Railway / reverse proxy headers
app.set('trust proxy', 1);

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

const defaultAllowedOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5000',
  'http://127.0.0.1:5000',
  'https://preeminent-torrone-ebf75d.netlify.app',
  'https://cllean-india.netlify.app'
];

const envOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

if (process.env.FRONTEND_URL) {
  envOrigins.push(process.env.FRONTEND_URL.trim());
}
if (process.env.RAILWAY_PUBLIC_DOMAIN) {
  envOrigins.push(`https://${process.env.RAILWAY_PUBLIC_DOMAIN.trim()}`);
}

const allowedOrigins = Array.from(new Set([...defaultAllowedOrigins, ...envOrigins]));

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps, curl, or same-origin requests)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin) || origin.endsWith('.up.railway.app')) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true
}));

// Health check endpoint (used by Railway & monitoring)
app.get('/api/health', (req, res) => {
  const isConnected = mongoose.connection.readyState === 1;
  res.status(isConnected ? 200 : 503).json({
    success: isConnected,
    status: isConnected ? 'active' : 'connecting',
    database: mongoose.connection.name || null,
    readyState: mongoose.connection.readyState,
    timestamp: new Date().toISOString()
  });
});

// Routes
app.use('/api/auth', authRouter);
app.use('/api/waste', require('./routes/waste'));
app.use('/api/points', require('./routes/points'));
app.use('/api/admin', require('./routes/admin'));

const frontendBuildDir = path.join(__dirname, '../frontend/build');
const frontendIndexFile = path.join(frontendBuildDir, 'index.html');
const hasFrontendBuild = fs.existsSync(frontendIndexFile);

if (hasFrontendBuild) {
  app.use(express.static(frontendBuildDir));
}

// API info route when frontend build is absent
app.get('/', (req, res) => {
  if (hasFrontendBuild) {
    return res.sendFile(frontendIndexFile);
  }
  return res.json({
    message: 'Waste Management API is running',
    status: 'active',
    timestamp: new Date().toISOString(),
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      waste: '/api/waste',
      points: '/api/points',
      admin: '/api/admin'
    }
  });
});

// 404 handler for API routes
app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`
  });
});

// SPA fallback when frontend build is present
if (hasFrontendBuild) {
  app.get('*', (req, res) => {
    res.sendFile(frontendIndexFile);
  });
} else {
  app.use((req, res) => {
    res.status(404).json({
      success: false,
      message: `Route not found: ${req.originalUrl}`
    });
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Server Error',
    ...(process.env.NODE_ENV === 'development' && { error: err.stack })
  });
});

const PORT = process.env.PORT || 5000;
let server;

const startServer = async () => {
  await connectDB();
  if (typeof authRouter.ensureAdminUser === 'function') {
    await authRouter.ensureAdminUser();
  }

  server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n🚀 Server running on port ${PORT}`);
    console.log(`📡 API URL: http://localhost:${PORT}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    if (hasFrontendBuild) {
      console.log(`🖥️  Serving frontend build from ${frontendBuildDir}`);
    }
  });
};

startServer();

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.log(`❌ Unhandled Rejection Error: ${err.message}`);
  if (server) {
    server.close(() => process.exit(1));
  } else {
    process.exit(1);
  }
});

// Handle graceful shutdown
const shutdown = async () => {
  console.log('👋 Shutdown signal received. Closing server...');
  if (server) {
    server.close(async () => {
      await mongoose.connection.close(false);
      console.log('MongoDB connection closed');
      process.exit(0);
    });
  } else {
    await mongoose.connection.close(false);
    process.exit(0);
  }
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
