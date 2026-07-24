require('dotenv').config();
const mongoose = require('mongoose');
const Song = require('./models/Song');

const songs = [
  {
    title: 'Midnight Drive', artist: 'The Signals', album: 'Night Lines', duration: '3:42',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    coverUrl: 'https://picsum.photos/seed/midnight-drive/600/600', genre: 'Synthwave',
    releaseDate: new Date('2024-03-15')
  },
  {
    title: 'Golden Hour', artist: 'Maya Lane', album: 'Golden Hour', duration: '4:08',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    coverUrl: 'https://picsum.photos/seed/golden-hour/600/600', genre: 'Pop',
    releaseDate: new Date('2023-08-04')
  },
  {
    title: 'Coastal Lights', artist: 'Nova Coast', album: 'Open Water', duration: '5:11',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    coverUrl: 'https://picsum.photos/seed/coastal-lights/600/600', genre: 'Indie',
    releaseDate: new Date('2022-06-17')
  },
  {
    title: 'Orbit', artist: 'Velvet Static', album: 'Orbit', duration: '4:26',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    coverUrl: 'https://picsum.photos/seed/orbit/600/600', genre: 'Electronic',
    releaseDate: new Date('2024-01-12')
  },
  {
    title: 'Paper Planes', artist: 'June Atlas', album: 'Small Worlds', duration: '4:35',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    coverUrl: 'https://picsum.photos/seed/paper-planes/600/600', genre: 'Alternative',
    releaseDate: new Date('2021-11-05')
  },
  {
    title: 'After the Rain', artist: 'Mira Vale', album: 'Still Air', duration: '5:28',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
    coverUrl: 'https://picsum.photos/seed/after-rain/600/600', genre: 'Ambient',
    releaseDate: new Date('2023-02-24')
  },
  {
    title: 'City Bloom', artist: 'The Daydreams', album: 'City Bloom', duration: '6:06',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3',
    coverUrl: 'https://picsum.photos/seed/city-bloom/600/600', genre: 'Pop',
    releaseDate: new Date('2024-05-31')
  },
  {
    title: 'Slow Motion', artist: 'Luna Park', album: 'Frames', duration: '5:16',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
    coverUrl: 'https://picsum.photos/seed/slow-motion/600/600', genre: 'Lo-fi',
    releaseDate: new Date('2022-09-09')
  }
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  // Upsert makes this safe to run more than once and never removes existing songs.
  await Promise.all(songs.map((song) => Song.updateOne(
    { title: song.title, artist: song.artist },
    { $set: song },
    { upsert: true }
  )));
  console.log(`Seeded ${songs.length} songs`);
  await mongoose.disconnect();
}

seed().catch((error) => { console.error(error); process.exit(1); });
