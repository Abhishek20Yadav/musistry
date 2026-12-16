const mongoose = require('mongoose');

const listeningEventSchema = new mongoose.Schema({
  trackSlug: { type: String, required: true, index: true },
  mood: { type: String, maxlength: 32, default: '' },
  language: { type: String, maxlength: 32, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('ListeningEvent', listeningEventSchema);
