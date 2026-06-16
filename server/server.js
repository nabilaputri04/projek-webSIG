const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

// Middlewares
app.use(cors());
app.use(express.json());

// Serve static files from the public directory
app.use(express.static(path.join(__dirname, '../public')));

// In-Memory Data Store (Fallback if no DB)
const earthquakeStore = [
  { id: 1, lat: -5.45, lng: 105.26, magnitude: 5.4, depth_km: 10, description: '45 km BaratDaya Bandar Lampung', felt_area: 'III-IV MMI Bandar Lampung', tsunami_potential: false, source: 'BMKG', event_time: new Date(Date.now() - 86400000).toISOString() },
  { id: 2, lat: -6.10, lng: 105.42, magnitude: 4.2, depth_km: 15, description: 'Dekat Gunung Krakatau', felt_area: 'II MMI Kalianda', tsunami_potential: false, source: 'BMKG', event_time: new Date(Date.now() - 172800000).toISOString() },
  { id: 3, lat: -5.30, lng: 104.50, magnitude: 3.5, depth_km: 20, description: 'Tanggamus', felt_area: '', tsunami_potential: false, source: 'BMKG', event_time: new Date(Date.now() - 259200000).toISOString() },
  { id: 4, lat: -5.50, lng: 103.80, magnitude: 6.1, depth_km: 25, description: 'Pesisir Barat Lampung', felt_area: 'V MMI Krui', tsunami_potential: false, source: 'BMKG', event_time: new Date(Date.now() - 345600000).toISOString() },
  { id: 5, lat: -5.80, lng: 105.60, magnitude: 3.1, depth_km: 12, description: 'Selat Sunda dekat Bakauheni', felt_area: '', tsunami_potential: false, source: 'BMKG', event_time: new Date(Date.now() - 432000000).toISOString() }
];

app.set('earthquakeStore', earthquakeStore);

// Import Routes
const earthquakesRouter = require('./routes/earthquakes');
const hazardZonesRouter = require('./routes/hazardZones');
const evacuationRouter = require('./routes/evacuation');
const educationRouter = require('./routes/education');

// Mount Routes
app.use('/api/earthquakes', earthquakesRouter);
app.use('/api/hazard-zones', hazardZonesRouter);
app.use('/api/evacuation', evacuationRouter);
app.use('/api/education', educationRouter);

// Socket.io Connection
io.on('connection', (socket) => {
  console.log('Client terhubung:', socket.id);
  socket.on('disconnect', () => {
    console.log('Client terputus:', socket.id);
  });
});

// Start Simulator
const { startSimulator } = require('./services/earthquakeSimulator');
startSimulator(io, earthquakeStore);

// Start Server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
