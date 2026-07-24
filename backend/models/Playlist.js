const mongoose = require('mongoose');

const PlaylistSchema = new mongoose.Schema({
    //Links the playlist directly to a specific user's ID from the user collection
    user : {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true 
    },
    songs: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'song'
    }
  ],
    createdAt: {
        type: Date,
        default: Date.now 
    }
});

module.exports = mongoose.model('playlist',PlaylistSchema);