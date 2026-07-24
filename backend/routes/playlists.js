const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth'); 
const Playlist = require('../models/Playlist');
const Song = require('../models/Song');
const mongoose = require('mongoose');

const isValidId = (id) => mongoose.isValidObjectId(id);

const findOwnedPlaylist = async (playlistId, userId, res) => {
  if (!isValidId(playlistId)) {
    res.status(404).json({ message: 'Playlist not found' });
    return null;
  }
  const playlist = await Playlist.findById(playlistId);
  if (!playlist) {
    res.status(404).json({ message: 'Playlist not found' });
    return null;
  }
  if (playlist.user.toString() !== userId) {
    res.status(403).json({ message: 'Not authorized to modify this playlist' });
    return null;
  }
  return playlist;
};

router.post('/', auth, async (req,res) =>{
    try{
        const {title,songs} = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({ message: 'Title is required' });
        }
        if (!Array.isArray(songs || [])) {
            return res.status(400).json({ message: 'songs must be an array' });
        }
        const songIds = songs || [];
        if (!songIds.every(isValidId) || new Set(songIds.map(String)).size !== songIds.length) {
            return res.status(400).json({ message: 'songs must contain unique valid song IDs' });
        }
        if (songIds.length && await Song.countDocuments({ _id: { $in: songIds } }) !== songIds.length) {
            return res.status(404).json({ message: 'One or more songs were not found' });
        }

        const newPlaylist = new Playlist({
            title: title.trim(),
            songs: songIds,
            user: req.user.id 
        });

        const playlist = await newPlaylist.save();
        res.json(playlist);
    }
    catch(err){
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

router.get('/',auth, async (req,res) =>{
    try {
    // .populate('songs') swaps out the raw IDs with the actual Song documents!
    const playlists = await Playlist.find({ user: req.user.id })
      .populate('songs') 
      .sort({ createdAt: -1 });
      
    res.json(playlists);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

router.delete('/:id', auth, async(req,res) =>{
    try{
        const playlist = await Playlist.findById(req.params.id);
        if(!playlist){
            return res.status(404).json({ message: 'Playlist not found'});
        }

        if (playlist.user.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized to delete this playlist' });
        }

        await playlist.deleteOne();
        res.json({message: 'Playlist removed successfully'});
    }
    catch(err){
        console.log(err.message);
        if (err.kind === 'ObjectId') return res.status(404).json({ message: 'Playlist not found' });
        res.status(500).send('Server Error');
    }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const { title } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Title is required' });
    }

    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({ message: 'Playlist not found' });
    }

    if (playlist.user.toString() !== req.user.id) {
      return res.status(403).json({
        message: 'Not authorized to update this playlist'
      });
    }

    playlist.title = title.trim();
    const updatedPlaylist = await playlist.save();

    res.json(updatedPlaylist);
  } catch (err) {
    console.log(err.message);

    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Playlist not found' });
    }

    res.status(500).send('Server Error');
  }
});

router.put('/:id/songs', auth, async (req, res) => {
  try {
    const { songId } = req.body;

    if (!songId) {
      return res.status(400).json({ message: 'songId is required' });
    }

    const playlist = await findOwnedPlaylist(req.params.id, req.user.id, res);
    if (!playlist) return;

    if (!isValidId(songId) || !await Song.exists({ _id: songId })) {
      return res.status(404).json({ message: 'Song not found' });
    }

    // avoid duplicate songs
    if (playlist.songs.some((id) => id.toString() === songId)) {
      return res.status(409).json({ message: 'Song already in playlist' });
    }

    playlist.songs.push(songId);
    const updatedPlaylist = await playlist.save();

    // return with populated songs so the frontend gets full song details
    await updatedPlaylist.populate('songs');

    res.json(updatedPlaylist);
  } catch (err) {
    console.log(err.message);

    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Playlist not found' });
    }

    res.status(500).send('Server Error');
  }
});

// Remove one song from a playlist owned by the current user.
router.delete('/:id/songs/:songId', auth, async (req, res) => {
  try {
    const playlist = await findOwnedPlaylist(req.params.id, req.user.id, res);
    if (!playlist) return;
    if (!isValidId(req.params.songId)) {
      return res.status(404).json({ message: 'Song not found in playlist' });
    }

    const originalLength = playlist.songs.length;
    playlist.songs = playlist.songs.filter((id) => id.toString() !== req.params.songId);
    if (playlist.songs.length === originalLength) {
      return res.status(404).json({ message: 'Song not found in playlist' });
    }

    await playlist.save();
    await playlist.populate('songs');
    res.json(playlist);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// The client must send every current song ID once, in the desired order.
router.put('/:id/reorder', auth, async (req, res) => {
  try {
    const { songIds } = req.body;
    if (!Array.isArray(songIds)) {
      return res.status(400).json({ message: 'songIds must be an array' });
    }
    const playlist = await findOwnedPlaylist(req.params.id, req.user.id, res);
    if (!playlist) return;

    const currentIds = playlist.songs.map((id) => id.toString());
    const requestedIds = songIds.map(String);
    const validIds = requestedIds.every(isValidId);
    const hasDuplicates = new Set(requestedIds).size !== requestedIds.length;
    const sameSongs = requestedIds.length === currentIds.length
      && requestedIds.every((id) => currentIds.includes(id));

    if (!validIds || hasDuplicates || !sameSongs) {
      return res.status(400).json({
        message: 'songIds must contain each existing playlist song exactly once'
      });
    }

    playlist.songs = requestedIds;
    await playlist.save();
    await playlist.populate('songs');
    res.json(playlist);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
