const express = require('express');
const router = express.Router();
const Favorite = require('../models/Favorite');

// CREATE – save a video to favorites
router.post('/', async (req, res) => {
  try {
    const { videoId, title, channelTitle, thumbnail } = req.body;
    const existing = await Favorite.findOne({ videoId });
    if (existing) return res.status(400).json({ error: 'Already saved' });
    const newFav = new Favorite({ videoId, title, channelTitle, thumbnail });
    await newFav.save();
    res.status(201).json(newFav);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// READ all favorites
router.get('/', async (req, res) => {
  const favs = await Favorite.find().sort({ createdAt: -1 });
  res.json(favs);
});

// UPDATE – add/change myNote
router.put('/:id', async (req, res) => {
  const updated = await Favorite.findByIdAndUpdate(
    req.params.id,
    { myNote: req.body.myNote },
    { new: true }
  );
  res.json(updated);
});

// DELETE
router.delete('/:id', async (req, res) => {
  await Favorite.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

module.exports = router;