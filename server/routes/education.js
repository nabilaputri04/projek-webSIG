const express = require('express');
const router = express.Router();

const educationData = [
  {
    category: 'Sebelum Gempa',
    items: [
      { title: 'Kenali Lingkungan Anda', description: 'Pelajari jalur evakuasi, lokasi titik kumpul, dan potensi bahaya di sekitar tempat tinggal Anda.' },
      { title: 'Siapkan Tas Siaga Bencana', description: 'Siapkan tas berisi air minum, makanan tahan lama, obat-obatan, senter, baterai cadangan.' }
    ]
  },
  {
    category: 'Saat Gempa Terjadi',
    items: [
      { title: 'Drop, Cover, Hold On', description: 'Segera merunduk, berlindung di bawah meja kokoh, dan berpegangan.' },
      { title: 'Jika di Pantai', description: 'Segera menjauh dari pantai menuju dataran tinggi untuk menghindari potensi tsunami.' }
    ]
  }
];

router.get('/', (req, res) => {
  res.json({ data: educationData });
});

module.exports = router;
