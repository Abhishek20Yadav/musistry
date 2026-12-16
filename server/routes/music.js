const express = require('express');
const Track = require('../models/Track');
const ListeningEvent = require('../models/ListeningEvent');
const starterTracks = require('../data/tracks');

function createMusicRouter(getDatabaseReady) {
  const router = express.Router();
  let demoTracks = [...starterTracks];

  function adminOnly(req, res, next) {
    const configured = process.env.ADMIN_KEY;
    const supplied = req.get('x-admin-key');
    if (!configured || !supplied || supplied !== configured) return res.status(401).json({ error: 'Admin key is missing or incorrect.' });
    next();
  }

  function normalizeTrack(body) {
    const title = String(body.title || '').trim().slice(0, 120);
    const artist = String(body.artist || '').trim().slice(0, 160);
    const youtubeInput = String(body.youtubeId || '').trim();
    const youtubeId = youtubeInput.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([A-Za-z0-9_-]{11})/)?.[1]
      || (youtubeInput.match(/^[A-Za-z0-9_-]{11}$/)?.[0]);
    if (!title || !artist || !youtubeId) throw new Error('Title, artist, and a valid YouTube video link or ID are required.');
    const slug = String(body.slug || `${title}-${artist}`).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
    const allowedTones = ['lilac', 'peach', 'orange', 'pink', 'blue', 'lavender', 'gold', 'mint'];
    const playlist = ['bhakti', 'nostalgia'].includes(body.collection || body.playlist) ? (body.collection || body.playlist) : '';
    return { slug, title, artist, language: String(body.language || 'Hindi').trim().slice(0, 32), year: Number(body.year) || null, mood: Array.isArray(body.mood) ? body.mood.map(x => String(x).slice(0, 32)).slice(0, 8) : String(body.mood || '').split(',').map(x => x.trim()).filter(Boolean).slice(0, 8), youtubeId, note: String(body.note || '').trim().slice(0, 180), tone: allowedTones.includes(body.tone) ? body.tone : 'lilac', featured: Boolean(body.featured), playlist };
  }

  router.get('/admin/session', adminOnly, (req, res) => res.json({ ok: true, persisted: getDatabaseReady() }));
  router.post('/admin/tracks', adminOnly, async (req, res, next) => {
    try {
      const track = normalizeTrack(req.body);
      if (getDatabaseReady()) await Track.create(track);
      else {
        if (demoTracks.some(item => item.slug === track.slug)) return res.status(409).json({ error: 'A song with this title already exists.' });
        demoTracks.push(track);
      }
      res.status(201).json({ track: { ...track, id: track.slug }, persisted: getDatabaseReady() });
    } catch (error) { if (error.code === 11000) return res.status(409).json({ error: 'A song with this title already exists.' }); if (error.message.startsWith('Title,')) return res.status(400).json({ error: error.message }); next(error); }
  });
  router.put('/admin/tracks/:slug', adminOnly, async (req, res, next) => {
    try {
      const current = getDatabaseReady() ? await Track.findOne({ slug: req.params.slug }).lean() : demoTracks.find(item => item.slug === req.params.slug);
      if (!current) return res.status(404).json({ error: 'Song not found.' });
      if (current.playlist === 'bus-driver') return res.status(403).json({ error: 'Bus Driver Playlist is curated by Musistry and cannot be changed in Admin.' });
      const track = normalizeTrack({ ...req.body, slug: req.params.slug });
      if (getDatabaseReady()) {
        const saved = await Track.findOneAndUpdate({ slug: req.params.slug }, { $set: track }, { new: true, runValidators: true });
        if (!saved) return res.status(404).json({ error: 'Song not found.' });
      } else {
        const index = demoTracks.findIndex(item => item.slug === req.params.slug);
        if (index < 0) return res.status(404).json({ error: 'Song not found.' });
        demoTracks[index] = track;
      }
      res.json({ track: { ...track, id: track.slug }, persisted: getDatabaseReady() });
    } catch (error) { if (error.message.startsWith('Title,')) return res.status(400).json({ error: error.message }); next(error); }
  });
  router.delete('/admin/tracks/:slug', adminOnly, async (req, res, next) => {
    try {
      const current = getDatabaseReady() ? await Track.findOne({ slug: req.params.slug }).lean() : demoTracks.find(item => item.slug === req.params.slug);
      if (!current) return res.status(404).json({ error: 'Song not found.' });
      if (current.playlist === 'bus-driver') return res.status(403).json({ error: 'Bus Driver Playlist is curated by Musistry and cannot be deleted in Admin.' });
      if (getDatabaseReady()) { const removed = await Track.findOneAndDelete({ slug: req.params.slug }); if (!removed) return res.status(404).json({ error: 'Song not found.' }); }
      else { const before = demoTracks.length; demoTracks = demoTracks.filter(item => item.slug !== req.params.slug); if (before === demoTracks.length) return res.status(404).json({ error: 'Song not found.' }); }
      res.json({ deleted: true, persisted: getDatabaseReady() });
    } catch (error) { next(error); }
  });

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
