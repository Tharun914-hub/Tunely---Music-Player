const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Song = require('../models/Song');

const isValidId = (id) => mongoose.isValidObjectId(id);
const publicUserFields = '-password -__v';

async function findSong(songId, res) {
  if (!isValidId(songId)) {
    res.status(404).json({ message: 'Song not found' });
    return null;
  }
  const song = await Song.findById(songId);
  if (!song) res.status(404).json({ message: 'Song not found' });
  return song;
}

// Return the signed-in user's profile without their password.
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(publicUserFields);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// Only allow editable profile fields; email, username, and password use separate flows.
router.put('/me', auth, async (req, res) => {
  try {
    const allowedFields = ['displayName', 'avatarUrl', 'bio'];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        if (typeof req.body[field] !== 'string') {
          return res.status(400).json({ message: `${field} must be a string` });
        }
        updates[field] = req.body[field].trim();
      }
    }
    if (!Object.keys(updates).length) {
      return res.status(400).json({ message: 'Provide displayName, avatarUrl, or bio' });
    }

    const user = await User.findByIdAndUpdate(req.user.id, updates, {
      new: true,
      runValidators: true
    }).select(publicUserFields);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/me/favorites', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('favorites').populate('favorites');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user.favorites);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/me/favorites/:songId', auth, async (req, res) => {
  try {
    const song = await findSong(req.params.songId, res);
    if (!song) return;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.favorites.some((id) => id.toString() === song.id)) {
      return res.status(409).json({ message: 'Song is already a favorite' });
    }
    user.favorites.push(song._id);
    await user.save();
    res.status(201).json(song);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/me/favorites/:songId', auth, async (req, res) => {
  try {
    if (!isValidId(req.params.songId)) return res.status(404).json({ message: 'Song not found' });
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const previousLength = user.favorites.length;
    user.favorites = user.favorites.filter((id) => id.toString() !== req.params.songId);
    if (user.favorites.length === previousLength) {
      return res.status(404).json({ message: 'Song is not in favorites' });
    }
    await user.save();
    res.json({ message: 'Song removed from favorites' });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// Call this endpoint when playback starts. Keep the most recent 20 plays.
router.post('/me/history/:songId', auth, async (req, res) => {
  try {
    const song = await findSong(req.params.songId, res);
    if (!song) return;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.listeningHistory.unshift({ song: song._id, playedAt: new Date() });
    user.listeningHistory = user.listeningHistory.slice(0, 20);
    await user.save();
    res.status(201).json({ song, playedAt: user.listeningHistory[0].playedAt });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/me/history', auth, async (req, res) => {
  try {
    const requestedLimit = Number.parseInt(req.query.limit, 10);
    const limit = Number.isInteger(requestedLimit) ? Math.min(Math.max(requestedLimit, 1), 50) : 20;
    const user = await User.findById(req.user.id)
      .select('listeningHistory')
      .populate('listeningHistory.song');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user.listeningHistory.slice(0, limit));
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
