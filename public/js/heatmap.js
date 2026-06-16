/**
 * HeatmapModule — Earthquake vulnerability heatmap layer
 * @module HeatmapModule
 */
window.HeatmapModule = (function () {
  'use strict';

  /* -------------------------------------------------- */
  /*  Private state                                      */
  /* -------------------------------------------------- */
  var heatLayer = null;
  var mapRef = null;
  var heatData = [];
  var isVisible = true;

  /* -------------------------------------------------- */
  /*  Public API                                         */
  /* -------------------------------------------------- */

  /**
   * Initialize the heatmap layer
   * @param {L.Map} map - Leaflet map instance
   */
  function initHeatmap(map) {
    mapRef = map;

    // Fetch heatmap data from API
    fetch('/api/earthquakes/heatmap')
      .then(function (res) { return res.json(); })
      .then(function (data) {
        var points = data.data || data;

        if (Array.isArray(points)) {
          heatData = points.map(function (p) {
            var lat = parseFloat(p.lat || p.latitude);
            var lng = parseFloat(p.lng || p.longitude);
            var intensity = parseFloat(p.intensity || p.magnitude || 0.5);

            // Normalize intensity to 0-1 range
            if (intensity > 1) {
              intensity = Math.min(intensity / 10, 1);
            }

            return [lat, lng, intensity];
          }).filter(function (p) {
            return !isNaN(p[0]) && !isNaN(p[1]);
          });
        }

        createHeatLayer();
      })
      .catch(function (err) {
        console.warn('Gagal memuat data heatmap:', err);
        // Create empty heatmap layer even if fetch fails
        heatData = [];
        createHeatLayer();
      });
  }

  /**
   * Create the Leaflet heat layer
   */
  function createHeatLayer() {
    if (!mapRef) return;

    heatLayer = L.heatLayer(heatData, {
      radius: 25,
      blur: 15,
      maxZoom: 12,
      max: 1.0,
      minOpacity: 0.3,
      gradient: {
        0.1: '#2ed573',
        0.3: '#ffa502',
        0.5: '#ff6348',
        0.7: '#ff4757',
        1.0: '#ff0000'
      }
    });

    if (isVisible) {
      heatLayer.addTo(mapRef);
    }
  }

  /**
   * Add a single point to the heatmap
   * @param {number} lat - Latitude
   * @param {number} lng - Longitude
   * @param {number} intensity - Intensity value (0–1)
   */
  function addPoint(lat, lng, intensity) {
    lat = parseFloat(lat);
    lng = parseFloat(lng);
    intensity = parseFloat(intensity) || 0.5;

    if (isNaN(lat) || isNaN(lng)) return;

    // Normalize
    if (intensity > 1) {
      intensity = Math.min(intensity / 10, 1);
    }

    heatData.push([lat, lng, intensity]);

    if (heatLayer) {
      heatLayer.setLatLngs(heatData);
    }
  }

  /**
   * Toggle heatmap visibility
   * @param {boolean} visible
   */
  function toggle(visible) {
    isVisible = visible;

    if (!mapRef || !heatLayer) return;

    if (visible) {
      if (!mapRef.hasLayer(heatLayer)) {
        heatLayer.addTo(mapRef);
      }
    } else {
      if (mapRef.hasLayer(heatLayer)) {
        mapRef.removeLayer(heatLayer);
      }
    }
  }

  /**
   * Get current visibility state
   * @returns {boolean}
   */
  function isLayerVisible() {
    return isVisible;
  }

  /**
   * Get the heat layer reference
   * @returns {L.HeatLayer|null}
   */
  function getLayer() {
    return heatLayer;
  }

  /* -------------------------------------------------- */
  /*  Export public API                                   */
  /* -------------------------------------------------- */
  return {
    initHeatmap: initHeatmap,
    addPoint: addPoint,
    toggle: toggle,
    isLayerVisible: isLayerVisible,
    getLayer: getLayer
  };

})();
