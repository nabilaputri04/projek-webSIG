const express = require('express');
const router = express.Router();

const routesData = [
  {
    type: "Feature",
    properties: { id: 1, route_name: "Jalur Evakuasi Kalianda - Dataran Tinggi" },
    geometry: { type: "LineString", coordinates: [[105.57, -5.72], [105.59, -5.70], [105.62, -5.68]] }
  },
  {
    type: "Feature",
    properties: { id: 2, route_name: "Jalur Evakuasi Pesisir Krui - Pedalaman" },
    geometry: { type: "LineString", coordinates: [[103.93, -5.18], [103.96, -5.15], [104.00, -5.10]] }
  },
  {
    type: "Feature",
    properties: { id: 3, route_name: "Jalur Evakuasi Bakauheni - Kalianda" },
    geometry: { type: "LineString", coordinates: [[105.75, -5.86], [105.70, -5.80], [105.65, -5.75]] }
  }
];

const assemblyPoints = [
  { id: 1, name: "Titik Kumpul Lapangan Korpri", lat: -5.4294, lng: 105.2611, capacity: 5000, facilities: "Tenda, P3K, Dapur Umum" },
  { id: 2, name: "Titik Kumpul GOR Kalianda", lat: -5.7232, lng: 105.6156, capacity: 3000, facilities: "Tenda, P3K" },
  { id: 3, name: "Titik Kumpul Dataran Tinggi Krui", lat: -5.1800, lng: 103.9400, capacity: 2000, facilities: "Logistik Darurat" },
  { id: 4, name: "Titik Kumpul Lapangan Pendopo Pringsewu", lat: -5.3500, lng: 104.9800, capacity: 4000, facilities: "Posko Kesehatan" },
  { id: 5, name: "Titik Kumpul Masjid Taqwa Metro", lat: -5.1100, lng: 105.3000, capacity: 2500, facilities: "Air Bersih, MCK" },
  { id: 6, name: "Titik Kumpul Islamic Center Kotabumi", lat: -4.8200, lng: 104.8800, capacity: 3500, facilities: "Dapur Umum, Tenda" },
  { id: 7, name: "Titik Kumpul Pemda Liwa", lat: -5.0300, lng: 104.0500, capacity: 1500, facilities: "P3K, Evakuasi Helikopter" },
  { id: 8, name: "Titik Kumpul Menara Siger Bakauheni", lat: -5.8681, lng: 105.7576, capacity: 4000, facilities: "Area Evakuasi Tsunami" }
];

router.get('/routes', (req, res) => {
  res.json({
    type: "FeatureCollection",
    features: routesData
  });
});

router.get('/assembly-points', (req, res) => {
  res.json({ data: assemblyPoints });
});

module.exports = router;
