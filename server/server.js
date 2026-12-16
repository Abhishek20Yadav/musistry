require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');
const { rateLimit } = require('express-rate-limit');
const { connectDatabase } = require('./config/database');
const { createMusicRouter } = require('./routes/music');

const PORT = Number(process.env.PORT || 3000);
const app = express();
const buildDir = require('fs').existsSync(path.join(__dirname, '..', 'dist', 'index.html'))
  ? path.join(__dirname, '..', 'dist')
  : path.join(__dirname, '..', 'client', 'dist');
app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.CLIENT_ORIGIN || ['http://localhost:5173', `http://localhost:${PORT}`] }));
app.use(express.json({ limit: '100kb' }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: 'draft-7', legacyHeaders: false }));
app.use('/api', createMusicRouter(() => mongoose.connection.readyState === 1));
app.get('/api/health', (req, res) => res.json({ ok: true, database: mongoose.connection.readyState === 1 ? 'connected' : 'demo-catalog' }));
app.use(express.static(buildDir));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(buildDir, 'index.html'), error => { if (error) next(); });
});
app.use((error, req, res, next) => {
  console.error(error);
  if (error.name === 'ValidationError') return res.status(400).json({ error: 'Invalid request.' });
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
});

connectDatabase(process.env.MONGODB_URI).catch(error => console.warn(error.message));
app.listen(PORT, () => console.log(`Musistry API listening at http://localhost:${PORT}`));
