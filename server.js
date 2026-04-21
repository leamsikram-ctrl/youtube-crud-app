require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Rate limiting (prevent abuse)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));
app.use(morgan('dev')); // log requests
app.use('/api/', limiter); // apply rate limiting to API routes
app.set('view engine', 'ejs');

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB error:', err));

// Routes
const favoritesRouter = require('./routes/favorites');
const youtubeRouter = require('./routes/youtube'); // we'll create this

app.use('/api/favorites', favoritesRouter);
app.use('/api/youtube', youtubeRouter);

// Serve frontend
app.get('/', (req, res) => {
  res.render('home');
});

app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

// Existing route for homepage
app.get('/', (req, res) => {
  res.render('index'); // will rename this to 'home.ejs' later (optional)
});

// New route for favorites page
app.get('/favorites', (req, res) => {
  res.render('favorites'); // we'll create favorites.ejs
});