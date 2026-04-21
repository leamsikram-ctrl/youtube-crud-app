const express = require('express');
const router = express.Router();
const Favorite = require('../models/Favorite');
const { body, validationResult } = require('express-validator');

// CREATE – with validation
router.post('/',
  [
    body('videoId').notEmpty().trim(),
    body('title').notEmpty().trim(),
    body('channelTitle').optional().trim(),
    body('thumbnail').optional().isURL(),
    body('myNote').optional().trim().escape() // sanitize HTML
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { videoId, title, channelTitle, thumbnail } = req.body;
      const existing = await Favorite.findOne({ videoId });
      if (existing) {
        return res.status(400).json({ error: 'Already in favorites' });
      }
      const newFav = new Favorite({ videoId, title, channelTitle, thumbnail });
      await newFav.save();
      res.status(201).json(newFav);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// READ all – with optional search (q parameter)
router.get('/', async (req, res) => {
  try {
    const { q } = req.query;
    let filter = {};
    if (q) {
      filter = {
        $or: [
          { title: { $regex: q, $options: 'i' } },
          { myNote: { $regex: q, $options: 'i' } }
        ]
      };
    }
    const favs = await Favorite.find(filter).sort({ createdAt: -1 });
    res.json(favs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE
router.put('/:id',
  [
    body('myNote').optional().trim().escape()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    try {
      const updated = await Favorite.findByIdAndUpdate(
        req.params.id,
        { myNote: req.body.myNote },
        { new: true, runValidators: true }
      );
      if (!updated) return res.status(404).json({ error: 'Not found' });
      res.json(updated);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// DELETE
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Favorite.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;