/**
 * MapModule — Leaflet map initialization and earthquake marker management
 * @module MapModule
 */
window.MapModule = (function () {
  'use strict';

  /* -------------------------------------------------- */
  /*  Private state                                      */
  /* -------------------------------------------------- */
  var map = null;

  // Layer groups
  var markersLayer   = L.layerGroup();
  var zonesLayer     = L.layerGroup();
  var evacuationLayer = L.layerGroup();
  var assemblyLayer  = L.layerGroup();

  // Base layers
  var baseLayers = {};
  var overlayLayers = {};

  // Marker store (id -> marker)
  var markerStore = {};

  /* -------------------------------------------------- */
  /*  Helpers                                            */
  /* -------------------------------------------------- */

  /**
   * Get marker color based on magnitude
   */
  function getMagColor(mag) {
    if (mag >= 7.0) return '#ff4757';
    if (mag >= 5.0) return '#ff6348';
    if (mag >= 3.0) return '#ffa502';
    return '#2ed573';
  }

  /**
   * Get marker radius based on magnitude
   */
  function getMagRadius(mag) {
    if (mag >= 7.0) return 16;
    if (mag >= 5.0) return 12;
    if (mag >= 3.0) return 8;
    return 5;
  }

  /**
   * Get magnitude label
   */
  function getMagLabel(mag) {
    if (mag >= 7.0) return 'Major';
    if (mag >= 5.0) return 'Kuat';
    if (mag >= 3.0) return 'Sedang';
    return 'Ringan';
  }

  /**
   * Get CSS class for magnitude badge
   */
  function getMagClass(mag) {
    if (mag >= 7.0) return 'mag-major';
    if (mag >= 5.0) return 'mag-high';
    if (mag >= 3.0) return 'mag-medium';
    return 'mag-low';
  }

  /**
   * Format date to Indonesian locale
   */
  function formatDate(dateStr) {
    try {
      var d = new Date(dateStr);
      return d.toLocaleDateString('id-ID', {
        day: 'numeric', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      });
    } catch (e) {
      return dateStr || '-';
    }
  }

  /**
   * Build popup HTML for an earthquake
   */
  function buildPopupHTML(quake) {
    var mag = parseFloat(quake.magnitude) || 0;
    var color = getMagColor(mag);
    var label = getMagLabel(mag);
    var depth = quake.depth || quake.kedalaman || '-';
    var location = quake.location || quake.lokasi || quake.wilayah || 'Tidak diketahui';
    var time = formatDate(quake.time || quake.waktu || quake.created_at);
    var lat = parseFloat(quake.lat || quake.latitude) || 0;
    var lng = parseFloat(quake.lng || quake.longitude) || 0;

    return '' +
      '<div class="quake-popup">' +
        '<div class="quake-popup-header">' +
          '<span class="quake-popup-mag" style="color:' + color + '">' + mag.toFixed(1) + '</span>' +
          '<div>' +
            '<div class="quake-popup-title">' + location + '</div>' +
            '<small style="color:var(--text-muted)">' + label + '</small>' +
          '</div>' +
        '</div>' +
        '<div class="quake-popup-detail"><span>Waktu</span><strong>' + time + '</strong></div>' +
        '<div class="quake-popup-detail"><span>Kedalaman</span><strong>' + depth + ' km</strong></div>' +
        '<div class="quake-popup-detail"><span>Koordinat</span><strong>' + lat.toFixed(4) + ', ' + lng.toFixed(4) + '</strong></div>' +
      '</div>';
  }

  /**
   * Get zone color by risk_level
   */
  function getZoneColor(riskLevel) {
    var level = (riskLevel || '').toLowerCase();
    if (level === 'sangat tinggi' || level === 'very_high') return '#ff4757';
    if (level === 'tinggi' || level === 'high') return '#ffa502';
    if (level === 'sedang' || level === 'medium') return '#ffeaa7';
    if (level === 'rendah' || level === 'low') return '#2ed573';
    return '#8899b4';
  }

  /* -------------------------------------------------- */
  /*  Public API                                         */
  /* -------------------------------------------------- */

  /**
   * Initialize the Leaflet map
   * @returns {L.Map} The map instance
   */
  function init() {
    // Create map
    map = L.map('map', {
      center: [-5.45, 105.0],
      zoom: 8,
      zoomControl: true,
      attributionControl: true
    });

    // --- Base Layers ---
    var osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19
    });

    var darkLayer = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://carto.com/">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 20
    });

    var satelliteLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      attribution: '&copy; <a href="https://www.esri.com/">Esri</a>',
      maxZoom: 18
    });

    // Default: CartoDB Dark
    darkLayer.addTo(map);

    baseLayers = {
      '🌑 CartoDB Dark': darkLayer,
      '🗺️ OpenStreetMap': osmLayer,
      '🛰️ Esri Satellite': satelliteLayer
    };

    // --- Overlay Layers ---
    markersLayer.addTo(map);
    zonesLayer.addTo(map);

    overlayLayers = {
      'Marker Gempa': markersLayer,
      'Zona Kerawanan': zonesLayer,
      'Jalur Evakuasi': evacuationLayer,
      'Titik Kumpul': assemblyLayer
    };

    // Leaflet layer control
    L.control.layers(baseLayers, overlayLayers, {
      position: 'topright',
      collapsed: true
    }).addTo(map);

    // Scale control
    L.control.scale({
      imperial: false,
      position: 'bottomleft'
    }).addTo(map);

    return map;
  }

  /**
   * Add an earthquake marker to the map
   * @param {Object} quake - Earthquake data
   * @param {boolean} [animate=false] - Whether to animate the marker
   * @returns {L.CircleMarker}
   */
  function addEarthquakeMarker(quake, animate) {
    var lat = parseFloat(quake.lat || quake.latitude);
    var lng = parseFloat(quake.lng || quake.longitude);
    var mag = parseFloat(quake.magnitude) || 0;

    if (isNaN(lat) || isNaN(lng)) return null;

    var color = getMagColor(mag);
    var radius = getMagRadius(mag);

    var marker = L.circleMarker([lat, lng], {
      radius: radius,
      fillColor: color,
      color: color,
      weight: 2,
      opacity: 0.9,
      fillOpacity: 0.55,
      className: animate ? 'earthquake-marker-pulse earthquake-marker-new' : ''
    });

    marker.bindPopup(buildPopupHTML(quake), {
      maxWidth: 280,
      className: 'quake-popup-wrapper'
    });

    marker.addTo(markersLayer);

    // Store for later reference
    var id = quake.id || (lat + '_' + lng + '_' + mag);
    markerStore[id] = marker;

    // If this is a new animated quake, add pulse ring effect
    if (animate && mag >= 4.0) {
      addPulseEffect(lat, lng, color);
    }

    return marker;
  }

  /**
   * Add a temporary pulsating ring at a location
   */
  function addPulseEffect(lat, lng, color) {
    var pulseIcon = L.divIcon({
      className: '',
      html: '<div class="pulse-ring" style="border-color:' + color + '"></div>',
      iconSize: [0, 0]
    });

    var pulseMarker = L.marker([lat, lng], { icon: pulseIcon, interactive: false });
    pulseMarker.addTo(map);

    // Remove after animation cycles
    setTimeout(function () {
      map.removeLayer(pulseMarker);
    }, 6000);
  }

  /**
   * Load hazard zones from API
   */
  function loadHazardZones() {
    fetch('/api/hazard-zones')
      .then(function (res) { return res.json(); })
      .then(function (data) {
        var geojsonData = data.data || data;
        if (!geojsonData || !geojsonData.features) return;

        L.geoJSON(geojsonData, {
          style: function (feature) {
            var risk = feature.properties.risk_level || feature.properties.tingkat_risiko || 'sedang';
            var zoneColor = getZoneColor(risk);
            return {
              fillColor: zoneColor,
              fillOpacity: 0.2,
              color: zoneColor,
              weight: 2,
              opacity: 0.6,
              dashArray: '4'
            };
          },
          onEachFeature: function (feature, layer) {
            var props = feature.properties;
            var name = props.name || props.nama || 'Zona';
            var risk = props.risk_level || props.tingkat_risiko || '-';
            layer.bindPopup(
              '<div class="quake-popup">' +
                '<strong>' + name + '</strong><br>' +
                '<span style="color:var(--text-secondary)">Tingkat Risiko: </span>' +
                '<strong style="color:' + getZoneColor(risk) + '">' + risk + '</strong>' +
              '</div>'
            );
          }
        }).addTo(zonesLayer);
      })
      .catch(function (err) {
        console.warn('Gagal memuat zona kerawanan:', err);
      });
  }

  /**
   * Load evacuation routes from API
   */
  function loadEvacuationRoutes() {
    fetch('/api/evacuation/routes')
      .then(function (res) { return res.json(); })
      .then(function (data) {
        var geojsonData = data.data || data;
        if (!geojsonData || !geojsonData.features) return;

        L.geoJSON(geojsonData, {
          style: function () {
            return {
              color: '#00d4aa',
              weight: 3,
              opacity: 0.8,
              dashArray: '8 6',
              lineCap: 'round'
            };
          },
          onEachFeature: function (feature, layer) {
            var props = feature.properties;
            var name = props.name || props.nama || 'Jalur Evakuasi';
            layer.bindPopup(
              '<div class="quake-popup">' +
                '<strong>🛤️ ' + name + '</strong>' +
                (props.description ? '<br><span style="color:var(--text-secondary)">' + props.description + '</span>' : '') +
              '</div>'
            );
          }
        }).addTo(evacuationLayer);
      })
      .catch(function (err) {
        console.warn('Gagal memuat jalur evakuasi:', err);
      });
  }

  /**
   * Load assembly points from API
   */
  function loadAssemblyPoints() {
    fetch('/api/evacuation/assembly-points')
      .then(function (res) { return res.json(); })
      .then(function (data) {
        var points = data.data || data;
        if (!Array.isArray(points)) return;

        points.forEach(function (point) {
          var lat = parseFloat(point.lat || point.latitude);
          var lng = parseFloat(point.lng || point.longitude);
          if (isNaN(lat) || isNaN(lng)) return;

          var icon = L.divIcon({
            className: 'assembly-icon',
            html: '🏁',
            iconSize: [28, 28],
            iconAnchor: [14, 14]
          });

          var marker = L.marker([lat, lng], { icon: icon });
          marker.bindPopup(
            '<div class="quake-popup">' +
              '<strong>🏁 ' + (point.name || point.nama || 'Titik Kumpul') + '</strong>' +
              (point.capacity ? '<br><span style="color:var(--text-secondary)">Kapasitas: ' + point.capacity + ' orang</span>' : '') +
              (point.address ? '<br><span style="color:var(--text-secondary)">' + point.address + '</span>' : '') +
            '</div>'
          );
          marker.addTo(assemblyLayer);
        });
      })
      .catch(function (err) {
        console.warn('Gagal memuat titik kumpul:', err);
      });
  }

  /**
   * Smooth fly to a specific location
   */
  function flyToQuake(lat, lng) {
    if (!map) return;
    map.flyTo([lat, lng], 12, {
      duration: 1.5,
      easeLinearity: 0.25
    });
  }

  /**
   * Get the map instance
   */
  function getMap() {
    return map;
  }

  /**
   * Show/hide a layer group
   */
  function toggleLayer(layerGroup, visible) {
    if (!map) return;
    if (visible) {
      if (!map.hasLayer(layerGroup)) {
        map.addLayer(layerGroup);
      }
    } else {
      if (map.hasLayer(layerGroup)) {
        map.removeLayer(layerGroup);
      }
    }
  }

  /**
   * Get layer references for external toggle
   */
  function getLayers() {
    return {
      markers: markersLayer,
      zones: zonesLayer,
      evacuation: evacuationLayer,
      assembly: assemblyLayer
    };
  }

  /* -------------------------------------------------- */
  /*  Export public API                                   */
  /* -------------------------------------------------- */
  return {
    init: init,
    getMap: getMap,
    addEarthquakeMarker: addEarthquakeMarker,
    loadHazardZones: loadHazardZones,
    loadEvacuationRoutes: loadEvacuationRoutes,
    loadAssemblyPoints: loadAssemblyPoints,
    flyToQuake: flyToQuake,
    toggleLayer: toggleLayer,
    getLayers: getLayers,
    getMagColor: getMagColor,
    getMagClass: getMagClass,
    getMagLabel: getMagLabel
  };

})();
