// routes/songs.js
const express = require('express');
const router = express.Router();
const Song = require('../models/Song');


router.get('/', async (req, res) => {
  try {
    const { search, artist, genre } = req.query;
    const filters = {};

    // Escape user input so it is treated as text, not a regular-expression pattern.
    const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (search && search.trim()) {
      const query = new RegExp(escapeRegex(search.trim()), 'i');
      filters.$or = [{ title: query }, { artist: query }, { album: query }];
    }
    if (artist && artist.trim()) filters.artist = new RegExp(`^${escapeRegex(artist.trim())}$`, 'i');
    if (genre && genre.trim()) filters.genre = new RegExp(`^${escapeRegex(genre.trim())}$`, 'i');

    const songs = await Song.find(filters).sort({ title: 1 });
    res.json(songs);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Songs are seeded for now. Add a protected admin upload route after introducing roles.

module.exports = router;
