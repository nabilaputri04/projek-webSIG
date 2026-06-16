/**
 * EducationModule — Earthquake education & mitigation content
 * @module EducationModule
 */
window.EducationModule = (function () {
  'use strict';

  /* -------------------------------------------------- */
  /*  Private state                                      */
  /* -------------------------------------------------- */
  var container = null;

  /**
   * Default education content (fallback if API unavailable)
   */
  var defaultContent = [
    {
      category: 'Sebelum Gempa',
      icon: '',
      items: [
        {
          title: 'Kenali Lingkungan Anda',
          description: 'Pelajari jalur evakuasi, lokasi titik kumpul, dan potensi bahaya di sekitar tempat tinggal Anda. Identifikasi area aman di setiap ruangan.'
        },
        {
          title: 'Siapkan Tas Siaga Bencana',
          description: 'Siapkan tas berisi air minum, makanan tahan lama, obat-obatan, senter, baterai cadangan, dokumen penting, dan perlengkapan P3K.'
        },
        {
          title: 'Latihan Simulasi Berkala',
          description: 'Lakukan simulasi gempa bersama keluarga minimal 2 kali setahun. Pastikan semua anggota keluarga tahu cara berlindung dan jalur evakuasi.'
        },
        {
          title: 'Perkuat Struktur Bangunan',
          description: 'Pastikan bangunan memenuhi standar tahan gempa. Perkuat dinding, atap, dan fondasi. Kencangkan furnitur berat ke dinding.'
        }
      ]
    },
    {
      category: 'Saat Gempa Terjadi',
      icon: '',
      items: [
        {
          title: 'Drop, Cover, Hold On',
          description: 'Segera merunduk, berlindung di bawah meja kokoh, dan berpegangan. Lindungi kepala dan leher Anda dengan tangan.'
        },
        {
          title: 'Jika di Dalam Gedung',
          description: 'Jauhi jendela, kaca, dan benda yang bisa jatuh. Jangan gunakan lift. Tetap di tempat sampai guncangan berhenti.'
        },
        {
          title: 'Jika di Luar Ruangan',
          description: 'Jauhi gedung, tiang listrik, dan pohon. Berlindung di area terbuka. Jika berkendara, berhenti di tempat aman jauh dari jembatan.'
        },
        {
          title: 'Jika di Pantai',
          description: 'Segera menjauh dari pantai menuju dataran tinggi. Jika merasakan guncangan kuat, jangan tunggu peringatan tsunami resmi.'
        }
      ]
    },
    {
      category: 'Sesudah Gempa',
      icon: '',
      items: [
        {
          title: 'Periksa Keadaan Sekitar',
          description: 'Periksa cedera pada diri sendiri dan orang lain. Berikan pertolongan pertama. Periksa kerusakan struktural bangunan.'
        },
        {
          title: 'Waspadai Gempa Susulan',
          description: 'Gempa susulan (aftershock) dapat terjadi dalam hitungan menit hingga berhari-hari. Tetap waspada dan siap mengungsi.'
        },
        {
          title: 'Periksa Instalasi Rumah',
          description: 'Periksa sambungan gas, listrik, dan air. Matikan jika ada kebocoran. Jangan gunakan api terbuka jika mencium bau gas.'
        },
        {
          title: 'Ikuti Arahan Petugas',
          description: 'Dengarkan informasi dari BMKG dan BNPB. Jangan menyebarkan berita bohong. Evakuasi jika diperintahkan.'
        }
      ]
    },
    {
      category: 'Standar Bangunan Tahan Gempa',
      icon: '',
      items: [
        {
          title: 'Fondasi yang Kuat',
          description: 'Gunakan fondasi cakar ayam atau bored pile yang sesuai dengan kondisi tanah. Fondasi harus terhubung dengan sloof beton bertulang.'
        },
        {
          title: 'Kolom dan Balok Beton Bertulang',
          description: 'Setiap 12 m² harus ada kolom beton bertulang. Sambungan kolom-balok harus rigid dengan sengkang tertutup.'
        },
        {
          title: 'Dinding yang Tepat',
          description: 'Gunakan angker antara dinding dan kolom. Dinding bata harus diplester kedua sisi. Pertimbangkan dinding geser untuk bangunan bertingkat.'
        },
        {
          title: 'Atap Ringan dan Terikat',
          description: 'Gunakan material atap yang ringan. Rangka atap harus terikat kuat pada ring balok atas. Hindari atap dak beton yang terlalu berat.'
        }
      ]
    },
    {
      category: 'Tips Masyarakat Pesisir',
      icon: '',
      items: [
        {
          title: 'Kenali Tanda-Tanda Tsunami',
          description: 'Air laut surut secara tiba-tiba, suara gemuruh dari arah laut, dan hewan-hewan bergerak menjauh dari pantai adalah tanda-tanda peringatan alami.'
        },
        {
          title: 'Peta Jalur Evakuasi Tsunami',
          description: 'Pelajari peta jalur evakuasi tsunami di daerah Anda. Tentukan titik kumpul di dataran tinggi minimal 30 meter dari permukaan laut.'
        },
        {
          title: 'Aturan 20-20-20',
          description: 'Jika merasakan gempa > 20 detik, segera evakuasi dalam 20 menit ke ketinggian > 20 meter. Jangan kembali sebelum ada informasi aman.'
        },
        {
          title: 'Sirine dan Peringatan',
          description: 'Kenali bunyi sirine peringatan tsunami di daerah Anda. Jika sirine berbunyi, segera evakuasi tanpa menunggu konfirmasi visual.'
        }
      ]
    },
    {
      category: 'Simulasi Mandiri',
      icon: '',
      items: [
        {
          title: 'Simulasi di Rumah',
          description: 'Tentukan tempat berlindung di setiap ruangan. Latih semua anggota keluarga cara merunduk dan berlindung. Tentukan titik pertemuan di luar rumah.'
        },
        {
          title: 'Simulasi Evakuasi',
          description: 'Ukur waktu yang diperlukan untuk evakuasi dari rumah ke titik kumpul. Latihan minimal 2 kali setahun dengan berbagai skenario.'
        },
        {
          title: 'Periksa Kesiapan Berkala',
          description: 'Setiap 3 bulan, periksa kelengkapan tas siaga bencana. Ganti makanan dan air yang sudah kedaluwarsa. Perbarui kontak darurat.'
        },
        {
          title: 'Edukasi Anak-Anak',
          description: 'Ajarkan anak-anak tentang gempa dengan cara yang menyenangkan. Gunakan permainan simulasi dan cerita bergambar. Pastikan mereka tahu nomor darurat.'
        }
      ]
    }
  ];

  /* -------------------------------------------------- */
  /*  Helpers                                            */
  /* -------------------------------------------------- */

  /**
   * Render education content as accordion cards
   */
  function renderContent(data) {
    if (!container) return;

    var html = '';

    data.forEach(function (category, index) {
      var isFirst = index === 0;
      html += '<div class="edu-category' + (isFirst ? ' open' : '') + '">';
      html += '  <div class="edu-category-header" data-index="' + index + '">';
      if (category.icon) {
        html += '    <span class="edu-category-icon">' + category.icon + '</span>';
      }
      html += '    <span class="edu-category-title">' + escapeHtml(category.category) + '</span>';
      html += '    <span class="edu-category-arrow">▼</span>';
      html += '  </div>';
      html += '  <div class="edu-category-body">';

      if (category.items && category.items.length) {
        category.items.forEach(function (item) {
          html += '<div class="edu-card">';
          html += '  <div class="edu-card-title">' + escapeHtml(item.title) + '</div>';
          html += '  <div class="edu-card-desc">' + escapeHtml(item.description) + '</div>';
          html += '</div>';
        });
      }

      html += '  </div>';
      html += '</div>';
    });

    container.innerHTML = html;

    // Bind accordion click handlers
    var headers = container.querySelectorAll('.edu-category-header');
    headers.forEach(function (header) {
      header.addEventListener('click', function () {
        var parent = header.parentElement;
        if (parent) {
          parent.classList.toggle('open');
        }
      });
    });
  }

  /**
   * Simple HTML escape
   */
  function escapeHtml(str) {
    if (!str) return '';
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  /**
   * Map API response to our expected format
   */
  function normalizeApiData(apiData) {
    // If API returns array of categories directly
    if (Array.isArray(apiData) && apiData.length > 0) {
      // Check if already in the right format
      if (apiData[0].category && apiData[0].items) {
        return apiData;
      }

      // If flat array of items, try to group by category
      var grouped = {};
      var categoryIcons = {
        'Sebelum Gempa': '🛡️',
        'Saat Gempa Terjadi': '⚡',
        'Sesudah Gempa': '🔄',
        'Standar Bangunan Tahan Gempa': '🏗️',
        'Tips Masyarakat Pesisir': '🌊',
        'Simulasi Mandiri': '🏃'
      };

      apiData.forEach(function (item) {
        var cat = item.category || item.kategori || 'Umum';
        if (!grouped[cat]) {
          grouped[cat] = {
            category: cat,
            icon: '',
            items: []
          };
        }
        grouped[cat].items.push({
          title: item.title || item.judul || '',
          description: item.description || item.deskripsi || item.content || item.konten || ''
        });
      });

      return Object.keys(grouped).map(function (key) { return grouped[key]; });
    }

    return null;
  }

  /* -------------------------------------------------- */
  /*  Public API                                         */
  /* -------------------------------------------------- */

  /**
   * Load education content from API (with fallback)
   */
  function loadContent() {
    container = document.getElementById('education-content');
    if (!container) return;

    fetch('/api/education')
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        var content = data.data || data;
        var normalized = normalizeApiData(content);

        if (normalized && normalized.length > 0) {
          renderContent(normalized);
        } else {
          // Use default content if API returns empty
          renderContent(defaultContent);
        }
      })
      .catch(function (err) {
        console.warn('Menggunakan konten edukasi default (API tidak tersedia):', err.message);
        renderContent(defaultContent);
      });
  }

  /* -------------------------------------------------- */
  /*  Export public API                                   */
  /* -------------------------------------------------- */
  return {
    loadContent: loadContent
  };

})();
