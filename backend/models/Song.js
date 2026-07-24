// models/Song.js
const mongoose = require('mongoose');

const SongSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  artist: {
    type: String,
    required: true,
    trim: true
  },
  album: {
    type: String,
    default: 'Single'
  },
  duration: {
    type: String, // e.g., "3:45"
    required: true
  },
  audioUrl: {
    type: String,
    required: true,
    trim: true
  },
  coverUrl: {
    type: String,
    default: '',
    trim: true
  },
  genre: {
    type: String,
    default: 'Unknown',
    trim: true,
    index: true
  },
  releaseDate: {
    type: Date
  }
}, { timestamps: true });

module.exports = mongoose.model('song', SongSchema);
