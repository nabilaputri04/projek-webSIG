const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  const store = req.app.get('earthquakeStore');
  let result = [...store];

  // Filters
  if (req.query.min_mag) {
    result = result.filter(q => q.magnitude >= parseFloat(req.query.min_mag));
  }
  if (req.query.year) {
    result = result.filter(q => new Date(q.event_time).getFullYear() === parseInt(req.query.year));
  }

  // Sort descending by time
  result.sort((a, b) => new Date(b.event_time) - new Date(a.event_time));

  res.json({ data: result });
});

router.get('/latest', (req, res) => {
  const store = req.app.get('earthquakeStore');
  const latest = store.length > 0 ? store[store.length - 1] : null;
  res.json({ data: latest });
});

router.get('/heatmap', (req, res) => {
  const store = req.app.get('earthquakeStore');
  const heatmapData = store.map(q => [q.lat, q.lng, q.magnitude / 10]);
  res.json({ data: heatmapData });
});

module.exports = router;
