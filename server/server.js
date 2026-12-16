require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');
const { rateLimit } = require('express-rate-limit');
const { connectDatabase } = require('./config/database');
const { createMusicRouter } = require('./routes/music');

const PORT = Number(process.env.PORT || 3000);
const app = express();
app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.CLIENT_ORIGIN || ['http://localhost:5173', `http://localhost:${PORT}`] }));
app.use(express.json({ limit: '100kb' }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: 'draft-7', legacyHeaders: false }));
app.use('/api', createMusicRouter(() => mongoose.connection.readyState === 1));
app.get('/', (req, res) => res.json({ ok: true, service: 'Musistry API', health: '/api/health' }));
app.get('/api/health', (req, res) => res.json({ ok: true, database: mongoose.connection.readyState === 1 ? 'connected' : 'demo-catalog' }));
app.use((req, res) => res.status(404).json({ error: 'Route not found.' }));
app.use((error, req, res, next) => {
  console.error(error);
  if (error.name === 'ValidationError') return res.status(400).json({ error: 'Invalid request.' });
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
});

connectDatabase(process.env.MONGODB_URI).catch(error => console.warn(error.message));
app.listen(PORT, () => console.log(`Musistry API listening at http://localhost:${PORT}`));
