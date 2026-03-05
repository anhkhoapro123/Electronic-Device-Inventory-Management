require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');

const connectDB = require('./config/database');
const errorHandler = require('./middleware/errorHandler');

// ========================
// IMPORT ROUTES
// ========================
const authRoutes = require('./routes/authRoutes');
const deviceRoutes = require('./routes/deviceRoutes');
const deviceCategoryRoutes = require('./routes/deviceCategoryRoutes');
const locationRoutes = require('./routes/locationRoutes');
const assignmentRoutes = require('./routes/assignmentRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// ========================
// CONNECT DATABASE
// ========================
connectDB();

// ========================
// SECURITY MIDDLEWARE
// ========================
app.use(helmet());
app.use(compression());

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Rate limit (100 requests / 15 phút)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests, please try again later.'
});
app.use('/api', limiter);

// ========================
// CORS
// ========================
app.use(cors({
  origin: process.env.CLIENT_URL || '*',
  credentials: true
}));

// ========================
// BODY PARSER
// ========================
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ========================
// STATIC FILES
// ========================
app.use(
  '/uploads',
  express.static(path.join(__dirname, 'uploads'))
);

// ========================
// API ROUTES
// ========================
app.use('/api/auth', authRoutes);
app.use('/api/devices', deviceRoutes);
app.use('/api/categories', deviceCategoryRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/dashboard', dashboardRoutes);

// ========================
// ROOT
// ========================
app.get('/', (req, res) => {
  res.json({
    name: 'Electronic Device Inventory Management API',
    version: '1.0.0',
    status: 'Running'
  });
});

// ========================
// HEALTH CHECK
// ========================
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    uptime: process.uptime(),
    timestamp: new Date()
  });
});

// ========================
// 404 HANDLER
// ========================
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API route not found'
  });
});

// ========================
// ERROR HANDLER
// ========================
app.use(errorHandler);

// ========================
// START SERVER
// ========================
app.listen(PORT, () => {
  console.log(`
========================================
🚀 Server running on port ${PORT}
🌍 Environment: ${process.env.NODE_ENV || 'development'}
📡 API Base URL: http://localhost:${PORT}/api
========================================
  `);
});