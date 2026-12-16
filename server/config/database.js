const mongoose = require('mongoose');
const Track = require('../models/Track');
const starterTracks = require('../data/tracks');

async function connectDatabase(uri) {
  if (!uri) {
    console.warn('MongoDB is not configured; Musistry is using its bundled demo catalog.');
    return false;
  }
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 7000 });
    console.log('Connected to MongoDB');
    if (await Track.estimatedDocumentCount() === 0) {
      await Track.insertMany(starterTracks);
      console.log(`Added ${starterTracks.length} starter tracks to the Musistry catalog`);
    }
    return true;
  } catch (error) {
    console.warn(`MongoDB unavailable; using the bundled demo catalog. ${error.message}`);
    return false;
  }
}

module.exports = { connectDatabase };
