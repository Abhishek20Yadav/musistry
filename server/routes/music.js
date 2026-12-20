const express = require('express');
const Track = require('../models/Track');
const ListeningEvent = require('../models/ListeningEvent');
const starterTracks = require('../data/tracks');

function createMusicRouter(getDatabaseReady) {
  const router = express.Router();
  let demoTracks = [...starterTracks];

  router.get('/tracks', async (req, res, next) => {
    try {
      const { language, mood, q, nostalgia } = req.query;
      let items;
      if (getDatabaseReady()) {
        const query = {};
        if (language && language !== 'All languages') query.language = String(language).slice(0, 32);
        if (mood && mood !== 'all') query.mood = String(mood).slice(0, 32);
        if (nostalgia === 'true') query.mood = 'nostalgia';
        if (q) {
          const safe = String(q).slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          query.$or = [{ title: { $regex: safe, $options: 'i' } }, { artist: { $regex: safe, $options: 'i' } }];
        }
        items = await Track.find(query).sort({ featured: -1, year: 1 }).lean();
      } else {
        items = demoTracks.filter(track => (!language || language === 'All languages' || track.language === language)
          && (!mood || mood === 'all' || track.mood.includes(mood) || (nostalgia === 'true' && track.mood.includes('nostalgia')))
          && (!q || `${track.title} ${track.artist}`.toLowerCase().includes(String(q).toLowerCase())));
      }
      res.json({ tracks: items.map(track => ({ ...track, id: track.slug || track.id })) });
    } catch (error) { next(error); }
  });

  router.get('/moods', (req, res) => res.json({ moods: [
    { id: 'soft', label: 'Soft & slow', emoji: '☁️' }, { id: 'happy', label: 'Good mood', emoji: '☀️' },
    { id: 'heartbroken', label: 'Heartbroken', emoji: '🌧️' }, { id: 'energy', label: 'Need a boost', emoji: '⚡' },
    { id: 'focus', label: 'Focus mode', emoji: '🎧' }, { id: 'nostalgia', label: 'Take me back', emoji: '📼' }
  ] }));

  router.post('/listening-events', async (req, res, next) => {
    try {
      const trackId = String(req.body.trackId || '').slice(0, 80);
      if (!demoTracks.some(track => track.slug === trackId) && !getDatabaseReady()) return res.status(404).json({ error: 'Track not found.' });
      if (!trackId) return res.status(400).json({ error: 'Track is required.' });
      if (getDatabaseReady()) {
        await ListeningEvent.create({ trackSlug: trackId, mood: String(req.body.mood || '').slice(0, 32), language: String(req.body.language || '').slice(0, 32) });
        await Track.updateOne({ slug: trackId }, { $inc: { plays: 1 } });
      }
      res.status(202).json({ accepted: true, persisted: getDatabaseReady() });
    } catch (error) { next(error); }
  });

  return router;
}

module.exports = { createMusicRouter };
