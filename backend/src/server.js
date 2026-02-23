import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
// import connectDB from './config/db.js';  // Commented for demo mode
import errorHandler from './middleware/errorHandler.js';

// Import models to register associations
// import './models/index.js';  // Commented for demo mode

// Import Routes
import authRoutes from './routes/auth.js';
import workerRoutes from './routes/workers.js';
import jobRoutes from './routes/jobs.js';
import aiRoutes from './routes/ai.js';

// Load environment variables
dotenv.config();

// Connect to Database
// connectDB();  // Commented for demo mode
console.log('⚠️  Running in DEMO MODE - No database required for hackathon demo');

// Initialize Express app
const app = express();

// Security Middleware
app.use(helmet());

// CORS Configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true
}));

// Rate Limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api', limiter);

// Body Parser Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging Middleware (only in development)
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Health Check Route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'HireLocal AI Backend API is running! 🚀',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    endpoints: {
      auth: '/api/auth',
      workers: '/api/workers',
      jobs: '/api/jobs',
      ai: '/api/ai'
    }
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/workers', workerRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/ai', aiRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Error Handler Middleware (must be last)
app.use(errorHandler);

// Start Server (for local development only)
const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log('');
    console.log('🚀 ═══════════════════════════════════════════════════════');
    console.log(`🎯 HireLocal AI Backend Server Started!`);
    console.log(`📍 Server running on: http://localhost:${PORT}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
    console.log(`⚡ Ready to handle requests!`);
    console.log('🚀 ═══════════════════════════════════════════════════════');
    console.log('');
  });
}

// Export for Vercel serverless
export default app;