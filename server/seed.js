require('dotenv').config();
const mongoose = require('mongoose');
const Track = require('./models/Track');
const starterTracks = require('./data/tracks');

async function seed() {
  if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI in .env before seeding.');
  await mongoose.connect(process.env.MONGODB_URI);
  for (const track of starterTracks) {
    await Track.updateOne({ slug: track.slug }, { $set: track }, { upsert: true });
  }
  console.log(`Seeded ${starterTracks.length} Musistry songs`);
  await mongoose.disconnect();
}

seed().catch(async error => { console.error(error.message); await mongoose.disconnect().catch(() => {}); process.exit(1); });
