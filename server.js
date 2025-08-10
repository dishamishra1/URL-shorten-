const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(express.json());
app.use(cors());
app.use(express.static('public'));

// In-memory storage for development (when MongoDB is not available)
let inMemoryUrls = [];
let useMongoDB = false;

// Connect to MongoDB (fallback to in-memory if not available)
const connectDB = async () => {
  try {
    if (process.env.MONGODB_URI && process.env.MONGODB_URI !== 'mongodb://localhost:27017/urlshortener') {
      // Only try to connect if a custom MongoDB URI is provided
      await mongoose.connect(process.env.MONGODB_URI);
      console.log('MongoDB connected successfully');
      useMongoDB = true;
    } else {
      throw new Error('Using in-memory storage for development');
    }
  } catch (error) {
    console.log('MongoDB not available, using in-memory storage for development');
    console.log('To use MongoDB: install MongoDB and start it, or set MONGODB_URI in .env');
    useMongoDB = false;
  }
};

connectDB();

// Routes
const urlRoutes = require('./routes/url');
// Share the in-memory storage with routes
urlRoutes.inMemoryUrls = inMemoryUrls;
urlRoutes.useMongoDB = () => useMongoDB;
app.use('/api', urlRoutes);

// Serve frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Handle shortened URL redirects
app.get('/:code', async (req, res) => {
  try {
    if (useMongoDB) {
      const Url = require('./models/Url');
      const url = await Url.findOne({ urlCode: req.params.code });
      
      if (url) {
        // Increment click count
        url.clicks += 1;
        await url.save();
        return res.redirect(url.longUrl);
      } else {
        return res.status(404).json('No URL found');
      }
    } else {
      // Use in-memory storage
      const url = inMemoryUrls.find(u => u.urlCode === req.params.code);
      
      if (url) {
        // Increment click count
        url.clicks += 1;
        return res.redirect(url.longUrl);
      } else {
        return res.status(404).json('No URL found');
      }
    }
  } catch (err) {
    console.error(err);
    res.status(500).json('Server error');
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
