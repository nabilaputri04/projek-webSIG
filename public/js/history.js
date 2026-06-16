/**
 * HistoryModule — Earthquake history table, stats, and filtering
 * @module HistoryModule
 */
window.HistoryModule = (function () {
  'use strict';

  /* -------------------------------------------------- */
  /*  Private state                                      */
  /* -------------------------------------------------- */
  var allData = [];
  var elTbody = null;
  var elStats = null;
  var elFilterYear = null;
  var elFilterMag = null;

  /* -------------------------------------------------- */
  /*  Helpers                                            */
  /* -------------------------------------------------- */

  /**
   * Get magnitude CSS class
   */
  function getMagClass(mag) {
    if (mag >= 7.0) return 'mag-major';
    if (mag >= 5.0) return 'mag-high';
    if (mag >= 3.0) return 'mag-medium';
    return 'mag-low';
  }

  /**
   * Format date for display
   */
  function formatTime(dateStr) {
    try {
      var d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr || '-';
      var day = String(d.getDate()).padStart(2, '0');
      var months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
      var mon = months[d.getMonth()];
      var year = d.getFullYear();
      var hour = String(d.getHours()).padStart(2, '0');
      var min = String(d.getMinutes()).padStart(2, '0');
      return day + ' ' + mon + ' ' + year + ' ' + hour + ':' + min;
    } catch (e) {
      return dateStr || '-';
    }
  }

  /**
   * Extract year from date string
   */
  function getYear(dateStr) {
    try {
      var d = new Date(dateStr);
      return isNaN(d.getTime()) ? null : d.getFullYear();
    } catch (e) {
      return null;
    }
  }

  /**
   * Create a table row element for a quake record
   */
  function createRow(quake) {
    var mag = parseFloat(quake.magnitude) || 0;
    var depth = quake.depth || quake.kedalaman || '-';
    var location = quake.location || quake.lokasi || quake.wilayah || '-';
    var time = quake.time || quake.waktu || quake.created_at || '';
    var lat = parseFloat(quake.lat || quake.latitude) || 0;
    var lng = parseFloat(quake.lng || quake.longitude) || 0;

    var tr = document.createElement('tr');
    tr.setAttribute('data-lat', lat);
    tr.setAttribute('data-lng', lng);

    tr.innerHTML =
      '<td>' + formatTime(time) + '</td>' +
      '<td><span class="mag-badge ' + getMagClass(mag) + '">' + mag.toFixed(1) + '</span></td>' +
      '<td>' + depth + ' km</td>' +
      '<td title="' + escapeAttr(location) + '">' + escapeHtml(location) + '</td>';

    // Click handler — fly to quake on map
    tr.addEventListener('click', function () {
      if (window.MapModule && lat && lng) {
        window.MapModule.flyToQuake(lat, lng);

        // On mobile, close sidebar
        if (window.innerWidth <= 768 && window.PanelsModule) {
          window.PanelsModule.closeSidebar();
        }
      }
    });

    return tr;
  }

  /**
   * Render stats cards
   */
  function renderStats(data) {
    if (!elStats) return;

    var total = data.length;
    var maxMag = 0;
    var sumMag = 0;
    var latestTime = '';

    data.forEach(function (q) {
      var m = parseFloat(q.magnitude) || 0;
      if (m > maxMag) maxMag = m;
      sumMag += m;
      var t = q.time || q.waktu || q.created_at || '';
      if (t > latestTime) latestTime = t;
    });

    var avgMag = total > 0 ? (sumMag / total) : 0;

    elStats.innerHTML =
      '<div class="stat-card">' +
        '<div class="stat-value teal">' + total + '</div>' +
        '<div class="stat-label">Total Gempa</div>' +
      '</div>' +
      '<div class="stat-card">' +
        '<div class="stat-value red">' + maxMag.toFixed(1) + '</div>' +
        '<div class="stat-label">Magnitude Tertinggi</div>' +
      '</div>' +
      '<div class="stat-card">' +
        '<div class="stat-value amber">' + avgMag.toFixed(1) + '</div>' +
        '<div class="stat-label">Rata-Rata Magnitude</div>' +
      '</div>' +
      '<div class="stat-card">' +
        '<div class="stat-value default">' + formatTime(latestTime) + '</div>' +
        '<div class="stat-label">Gempa Terakhir</div>' +
      '</div>';
  }

  /**
   * Render the table body from data
   */
  function renderTable(data) {
    if (!elTbody) return;
    elTbody.innerHTML = '';

    if (data.length === 0) {
      var tr = document.createElement('tr');
      tr.innerHTML = '<td colspan="4" style="text-align:center;padding:30px;color:var(--text-muted)">Tidak ada data gempa</td>';
      elTbody.appendChild(tr);
      return;
    }

    data.forEach(function (quake) {
      elTbody.appendChild(createRow(quake));
    });
  }

  /**
   * Populate year filter dropdown from data
   */
  function populateYearFilter(data) {
    if (!elFilterYear) return;

    var years = {};
    data.forEach(function (q) {
      var y = getYear(q.time || q.waktu || q.created_at);
      if (y) years[y] = true;
    });

    var sortedYears = Object.keys(years).sort(function (a, b) { return b - a; });

    // Keep default option
    elFilterYear.innerHTML = '<option value="">Semua Tahun</option>';
    sortedYears.forEach(function (y) {
      var opt = document.createElement('option');
      opt.value = y;
      opt.textContent = y;
      elFilterYear.appendChild(opt);
    });
  }

  /**
   * Apply filters and re-render
   */
  function applyFilters() {
    var yearVal = elFilterYear ? elFilterYear.value : '';
    var magVal = elFilterMag ? elFilterMag.value : '';

    var filtered = allData.filter(function (q) {
      // Year filter
      if (yearVal) {
        var y = getYear(q.time || q.waktu || q.created_at);
        if (String(y) !== yearVal) return false;
      }

      // Magnitude filter
      if (magVal) {
        var m = parseFloat(q.magnitude) || 0;
        if (m < parseFloat(magVal)) return false;
      }

      return true;
    });

    renderStats(filtered);
    renderTable(filtered);
  }

  /**
   * Escape HTML entities
   */
  function escapeHtml(str) {
    if (!str) return '';
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  /**
   * Escape for HTML attribute
   */
  function escapeAttr(str) {
    return escapeHtml(str).replace(/"/g, '&quot;');
  }

  /* -------------------------------------------------- */
  /*  Public API                                         */
  /* -------------------------------------------------- */

  /**
   * Load earthquake history from API
   */
  function loadHistory() {
    elTbody     = document.getElementById('history-tbody');
    elStats     = document.getElementById('history-stats');
    elFilterYear = document.getElementById('filter-year');
    elFilterMag  = document.getElementById('filter-magnitude');

    // Bind filter change handlers
    if (elFilterYear) {
      elFilterYear.addEventListener('change', applyFilters);
    }
    if (elFilterMag) {
      elFilterMag.addEventListener('change', applyFilters);
    }

    // Fetch data
    fetch('/api/earthquakes')
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        var earthquakes = data.data || data;
        if (!Array.isArray(earthquakes)) {
          earthquakes = [];
        }

        allData = earthquakes;

        // Sort by time descending
        allData.sort(function (a, b) {
          var ta = new Date(a.time || a.waktu || a.created_at || 0).getTime();
          var tb = new Date(b.time || b.waktu || b.created_at || 0).getTime();
          return tb - ta;
        });

        populateYearFilter(allData);
        renderStats(allData);
        renderTable(allData);

        // Also add markers to map for existing data
        if (window.MapModule) {
          allData.forEach(function (quake) {
            window.MapModule.addEarthquakeMarker(quake, false);
          });
        }
      })
      .catch(function (err) {
        console.warn('Gagal memuat histori gempa:', err.message);
        if (elTbody) {
          elTbody.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:30px;color:var(--text-muted)">Gagal memuat data. Pastikan server berjalan.</td></tr>';
        }
        renderStats([]);
      });
  }

  /**
   * Add a new earthquake row to the top of the table (real-time)
   */
  function addRow(quake) {
    if (!quake) return;

    // Add to allData
    allData.unshift(quake);

    // Create and prepend row
    if (elTbody) {
      var row = createRow(quake);
      row.classList.add('row-new');

      if (elTbody.firstChild) {
        elTbody.insertBefore(row, elTbody.firstChild);
      } else {
        elTbody.appendChild(row);
      }

      // Remove empty state if present
      var loadingRow = elTbody.querySelector('.loading-row');
      if (loadingRow) {
        elTbody.removeChild(loadingRow);
      }
    }

    // Update stats
    renderStats(allData);
  }

  /* -------------------------------------------------- */
  /*  Export public API                                   */
  /* -------------------------------------------------- */
  return {
    loadHistory: loadHistory,
    addRow: addRow
  };

})();
