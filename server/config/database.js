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
    const existing = await Track.find({}, { slug: 1 }).lean();
    const existingSlugs = new Set(existing.map(track => track.slug));
    const missingTracks = starterTracks.filter(track => !existingSlugs.has(track.slug));
    if (missingTracks.length) await Track.insertMany(missingTracks, { ordered: false });
    const busDriverSlugs = starterTracks.filter(track => track.playlist === 'bus-driver').map(track => track.slug);
    if (busDriverSlugs.length) await Track.updateMany({ slug: { $in: busDriverSlugs } }, { $set: { playlist: 'bus-driver' } });
    if (missingTracks.length) console.log(`Added ${missingTracks.length} new starter tracks to the Musistry catalog`);
    return true;
  } catch (error) {
    console.warn(`MongoDB unavailable; using the bundled demo catalog. ${error.message}`);
    return false;
  }
}

module.exports = { connectDatabase };
