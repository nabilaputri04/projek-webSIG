/**
 * App.js — Main orchestrator for WasGempa WebGIS
 * Initializes all modules and wires up global interactions
 */
(function () {
  'use strict';

  /* -------------------------------------------------- */
  /*  Live Clock                                         */
  /* -------------------------------------------------- */
  function startClock() {
    var clockEl = document.querySelector('#live-clock .clock-time');
    if (!clockEl) return;

    function tick() {
      var now = new Date();
      var h = String(now.getHours()).padStart(2, '0');
      var m = String(now.getMinutes()).padStart(2, '0');
      var s = String(now.getSeconds()).padStart(2, '0');
      clockEl.textContent = h + ':' + m + ':' + s;
    }

    tick();
    setInterval(tick, 1000);
  }

  /* -------------------------------------------------- */
  /*  Layer Toggle Wiring                                */
  /* -------------------------------------------------- */
  function wireLayerToggles(map) {
    var layers = window.MapModule.getLayers();

    // Heatmap toggle
    var toggleHeatmap = document.getElementById('toggle-heatmap');
    if (toggleHeatmap) {
      toggleHeatmap.addEventListener('change', function () {
        window.HeatmapModule.toggle(this.checked);
      });
    }

    // Markers toggle
    var toggleMarkers = document.getElementById('toggle-markers');
    if (toggleMarkers) {
      toggleMarkers.addEventListener('change', function () {
        window.MapModule.toggleLayer(layers.markers, this.checked);
      });
    }

    // Zones toggle
    var toggleZones = document.getElementById('toggle-zones');
    if (toggleZones) {
      toggleZones.addEventListener('change', function () {
        window.MapModule.toggleLayer(layers.zones, this.checked);
      });
    }

    // Evacuation toggle
    var toggleEvac = document.getElementById('toggle-evacuation');
    if (toggleEvac) {
      toggleEvac.addEventListener('change', function () {
        window.MapModule.toggleLayer(layers.evacuation, this.checked);

        // Load routes on first enable
        if (this.checked && !toggleEvac._loaded) {
          window.MapModule.loadEvacuationRoutes();
          toggleEvac._loaded = true;
        }
      });
    }

    // Assembly toggle
    var toggleAssembly = document.getElementById('toggle-assembly');
    if (toggleAssembly) {
      toggleAssembly.addEventListener('change', function () {
        window.MapModule.toggleLayer(layers.assembly, this.checked);

        // Load points on first enable
        if (this.checked && !toggleAssembly._loaded) {
          window.MapModule.loadAssemblyPoints();
          toggleAssembly._loaded = true;
        }
      });
    }
  }

  /* -------------------------------------------------- */
  /*  Boot Sequence                                      */
  /* -------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', function () {

    console.log('%c WasGempa', 'font-size:20px;font-weight:700;color:#00d4aa');
    console.log('%cWebGIS WasGempa — Sistem Mitigasi Real-Time', 'font-size:12px;color:#8899b4');
    console.log('%c─────────────────────────────────────────', 'color:#1a2a44');

    // 1. Initialize Panels (tabs & sidebar)
    console.log('⚙️  Inisialisasi panel...');
    window.PanelsModule.init();

    // 2. Initialize Map
    console.log('🗺️  Inisialisasi peta...');
    var map = window.MapModule.init();

    // 3. Initialize Heatmap
    console.log('🔥  Inisialisasi heatmap...');
    window.HeatmapModule.initHeatmap(map);

    // 4. Initialize Real-time
    console.log('📡  Inisialisasi koneksi real-time...');
    window.RealtimeModule.init();

    // 5. Load Education Content
    console.log('📚  Memuat konten edukasi...');
    window.EducationModule.loadContent();

    // 6. Load Earthquake History
    console.log('📊  Memuat histori gempa...');
    window.HistoryModule.loadHistory();

    // 7. Load Hazard Zones
    console.log('🗺️  Memuat zona kerawanan...');
    window.MapModule.loadHazardZones();

    // 8. Start Live Clock
    console.log('🕐  Memulai jam...');
    startClock();

    // 9. Wire Layer Toggle Checkboxes
    wireLayerToggles(map);

    // Done
    console.log('%c✅ WasGempa — Sistem Aktif', 'font-size:13px;font-weight:600;color:#00d4aa');
    console.log('─────────────────────────────────────────');

  });

})();
