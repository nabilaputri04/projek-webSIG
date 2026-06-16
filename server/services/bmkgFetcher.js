const axios = require('axios');

async function fetchLatestQuake() {
  try {
    const res = await axios.get('https://data.bmkg.go.id/DataMKG/TEWS/autogempa.json');
    const gempa = res.data.Infogempa.gempa;
    const coords = gempa.Coordinates.split(',');
    return {
      lat: parseFloat(coords[0]),
      lng: parseFloat(coords[1]),
      magnitude: parseFloat(gempa.Magnitude),
      depth_km: parseInt(gempa.Kedalaman),
      description: gempa.Wilayah,
      felt_area: gempa.Dirasakan || '',
      tsunami_potential: gempa.Potensi.toLowerCase().includes('tsunami'),
      source: 'BMKG',
      event_time: gempa.DateTime
    };
  } catch (err) {
    console.error('Error fetching latest quake from BMKG:', err.message);
    return null;
  }
}

function startFetching(io, earthquakeStore, intervalMs = 60000) {
  let lastTime = null;
  
  setInterval(async () => {
    const quake = await fetchLatestQuake();
    if (quake && quake.event_time !== lastTime) {
      lastTime = quake.event_time;
      // Add id
      quake.id = 'bmkg-' + Date.now();
      earthquakeStore.push(quake);
      
      io.emit('new-earthquake', quake);
      if (quake.magnitude >= 5.0) {
        io.emit('earthquake-alert', quake);
      }
    }
  }, intervalMs);
}

module.exports = { startFetching, fetchLatestQuake };
