const mongoose = require('mongoose');

const favoriteSchema = new mongoose.Schema({
  videoId: { type: String, required: true, unique: true },
  title: String,
  channelTitle: String,
  thumbnail: String,
  myNote: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Favorite', favoriteSchema);