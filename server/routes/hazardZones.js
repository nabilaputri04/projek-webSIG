const express = require('express');
const router = express.Router();

const hazardZones = [
  {
    type: "Feature",
    properties: { id: 1, zone_name: "Selat Sunda (Krakatau)", risk_level: "sangat_tinggi", description: "Potensi tsunami dan gempa vulkanik/tektonik sangat tinggi." },
    geometry: { type: "Polygon", coordinates: [[[105.3, -6.0], [105.6, -6.0], [105.6, -6.3], [105.3, -6.3], [105.3, -6.0]]] }
  },
  {
    type: "Feature",
    properties: { id: 2, zone_name: "Pesisir Barat Lampung", risk_level: "tinggi", description: "Potensi gempa megathrust dan tsunami." },
    geometry: { type: "Polygon", coordinates: [[[103.5, -5.0], [104.2, -5.0], [104.4, -5.6], [103.5, -5.6], [103.5, -5.0]]] }
  },
  {
    type: "Feature",
    properties: { id: 3, zone_name: "Lampung Selatan (Pesisir)", risk_level: "tinggi", description: "Kawasan rawan tsunami dari Selat Sunda." },
    geometry: { type: "Polygon", coordinates: [[[105.5, -5.5], [105.9, -5.5], [105.9, -5.9], [105.5, -5.9], [105.5, -5.5]]] }
  },
  {
    type: "Feature",
    properties: { id: 4, zone_name: "Tanggamus", risk_level: "sedang", description: "Dilewati sesar aktif Sumatera." },
    geometry: { type: "Polygon", coordinates: [[[104.5, -5.3], [105.0, -5.3], [105.0, -5.6], [104.5, -5.6], [104.5, -5.3]]] }
  },
  {
    type: "Feature",
    properties: { id: 5, zone_name: "Lampung Tengah", risk_level: "rendah", description: "Jauh dari pesisir dan episentrum utama." },
    geometry: { type: "Polygon", coordinates: [[[104.8, -4.5], [105.5, -4.5], [105.5, -5.0], [104.8, -5.0], [104.8, -4.5]]] }
  }
];

router.get('/', (req, res) => {
  res.json({
    type: "FeatureCollection",
    features: hazardZones
  });
});

module.exports = router;
