const mongoose = require('mongoose');

const trackSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true, index: true },
  title: { type: String, required: true },
  artist: { type: String, required: true },
  language: { type: String, required: true, index: true },
  year: { type: Number, default: null },
  mood: { type: [String], default: [], index: true },
  youtubeId: { type: String, required: true },
  note: { type: String, default: '' },
  tone: { type: String, default: 'lilac' },
  featured: { type: Boolean, default: false },
  playlist: { type: String, enum: ['', 'bhakti', 'bus-driver', 'nostalgia'], default: '', index: true },
  plays: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Track', trackSchema);
