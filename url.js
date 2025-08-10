const express = require('express');
const router = express.Router();
const validUrl = require('valid-url');
const shortid = require('shortid');

const Url = require('../models/Url');

// Helper function to check if MongoDB is being used
const useMongoDB = () => {
  return router.useMongoDB ? router.useMongoDB() : false;
};

// Helper function to get in-memory storage
const getInMemoryUrls = () => {
  return router.inMemoryUrls || [];
};

// @route    POST /api/url/shorten
// @desc     Create short URL
router.post('/shorten', async (req, res) => {
  const { longUrl } = req.body;
  const baseUrl = process.env.BASE_URL || 'http://localhost:5000';

  // Check base url
  if (!validUrl.isUri(baseUrl)) {
    return res.status(401).json('Invalid base url');
  }

  // Create url code
  const urlCode = shortid.generate();

  // Check long url
  if (validUrl.isUri(longUrl)) {
    try {
      let url;
      
      if (useMongoDB()) {
        // Use MongoDB
        url = await Url.findOne({ longUrl });

        if (url) {
          res.json(url);
        } else {
          const shortUrl = baseUrl + '/' + urlCode;

          url = new Url({
            longUrl,
            shortUrl,
            urlCode,
            date: new Date()
          });

          await url.save();
          res.json(url);
        }
      } else {
        // Use in-memory storage
        const inMemoryUrls = getInMemoryUrls();
        url = inMemoryUrls.find(u => u.longUrl === longUrl);
        
        if (url) {
          res.json(url);
        } else {
          const shortUrl = baseUrl + '/' + urlCode;
          
          const newUrl = {
            longUrl,
            shortUrl,
            urlCode,
            clicks: 0,
            date: new Date().toISOString()
          };
          
          inMemoryUrls.push(newUrl);
          res.json(newUrl);
        }
      }
    } catch (err) {
      console.error(err);
      res.status(500).json('Server error');
    }
  } else {
    res.status(401).json('Invalid long url');
  }
});

// @route    GET /api/url/stats/:code
// @desc     Get URL statistics
router.get('/stats/:code', async (req, res) => {
  try {
    if (useMongoDB()) {
      // Use MongoDB
      const url = await Url.findOne({ urlCode: req.params.code });
      
      if (url) {
        res.json({
          longUrl: url.longUrl,
          shortUrl: url.shortUrl,
          clicks: url.clicks,
          date: url.date
        });
      } else {
        res.status(404).json('URL not found');
      }
    } else {
      // Use in-memory storage
      const inMemoryUrls = getInMemoryUrls();
      const url = inMemoryUrls.find(u => u.urlCode === req.params.code);
      
      if (url) {
        res.json({
          longUrl: url.longUrl,
          shortUrl: url.shortUrl,
          clicks: url.clicks,
          date: url.date
        });
      } else {
        res.status(404).json('URL not found');
      }
    }
  } catch (err) {
    console.error(err);
    res.status(500).json('Server error');
  }
});

// @route    GET /api/url/all
// @desc     Get all URLs (for admin/stats)
router.get('/all', async (req, res) => {
  try {
    if (useMongoDB()) {
      // Use MongoDB
      const urls = await Url.find().sort({ date: -1 });
      res.json(urls);
    } else {
      // Use in-memory storage
      const inMemoryUrls = getInMemoryUrls();
      const urls = inMemoryUrls.sort((a, b) => new Date(b.date) - new Date(a.date));
      res.json(urls);
    }
  } catch (err) {
    console.error(err);
    res.status(500).json('Server error');
  }
});

module.exports = router;
