const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const authRoutes       = require('./src/routes/authRoutes');
const gameRoutes       = require('./src/routes/gameRoutes');
const scenarioRoutes   = require('./src/routes/scenarioRoutes');
const leaderboardRoutes = require('./src/routes/leaderboardRoutes');
const playerRoutes     = require('./src/routes/playerRoutes');
const errorHandler     = require('./src/middleware/errorHandler');

const app = express();

// ── Security & utilities ──────────────────────────────────────────────────────
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// ── Rate limiting ─────────────────────────────────────────────────────────────
const limiter = rateLimit({
  windowMs: 60 * 1000,   // 1 minute
  max: 100,
  message: { error: 'Too many requests, slow down!' },
});
app.use(limiter);

// Auth rate limiter (stricter)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 20,
  message: { error: 'Too many auth attempts, please wait.' },
});

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth',        authLimiter, authRoutes);
app.use('/api/game',        gameRoutes);
app.use('/api/scenarios',   scenarioRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/players',     playerRoutes);

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'ok', game: 'Mindscape', timestamp: new Date().toISOString() });
});

// ── 404 handler ───────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
});

// ── Global error handler ──────────────────────────────────────────────────────
app.use(errorHandler);

module.exports = app;
