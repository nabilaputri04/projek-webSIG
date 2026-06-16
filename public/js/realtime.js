/**
 * RealtimeModule — Socket.io real-time earthquake event handling
 * @module RealtimeModule
 */
window.RealtimeModule = (function () {
  'use strict';

  /* -------------------------------------------------- */
  /*  Private state                                      */
  /* -------------------------------------------------- */
  var socket = null;
  var eventCount = 0;
  var alertTimeout = null;

  // DOM references (cached on init)
  var elStatus = null;
  var elStatusDot = null;
  var elStatusText = null;
  var elAlertBar = null;
  var elAlertText = null;
  var elAlertClose = null;
  var elSimCount = null;

  /* -------------------------------------------------- */
  /*  Helpers                                            */
  /* -------------------------------------------------- */

  /**
   * Set connection status in the header
   */
  function setStatus(state, text) {
    if (!elStatus) return;

    elStatus.className = 'status-' + state;
    elStatusText.textContent = text;
  }

  /**
   * Show the alert notification bar
   */
  function showAlert(message, severity) {
    if (!elAlertBar || !elAlertText) return;

    // Clear existing timeout
    if (alertTimeout) {
      clearTimeout(alertTimeout);
      alertTimeout = null;
    }

    // Set content
    elAlertText.textContent = message;

    // Set severity class
    elAlertBar.className = 'alert-visible';
    if (severity === 'warning' || severity === 'danger') {
      elAlertBar.classList.add('alert-warning');
    } else if (severity === 'info') {
      elAlertBar.classList.add('alert-info');
    }

    // Reset progress animation
    var progress = elAlertBar.querySelector('.alert-progress');
    if (progress) {
      progress.style.animation = 'none';
      // Force reflow
      void progress.offsetHeight;
      progress.style.animation = 'alertProgress 8s linear forwards';
    }

    // Auto dismiss after 8 seconds
    alertTimeout = setTimeout(function () {
      hideAlert();
    }, 8000);
  }

  /**
   * Hide the alert bar
   */
  function hideAlert() {
    if (!elAlertBar) return;
    elAlertBar.className = 'alert-hidden';
    if (alertTimeout) {
      clearTimeout(alertTimeout);
      alertTimeout = null;
    }
  }

  /**
   * Update the simulator event counter
   */
  function updateSimCount() {
    eventCount++;
    if (elSimCount) {
      elSimCount.textContent = eventCount;
    }
  }

  /**
   * Format magnitude for display
   */
  function formatMag(mag) {
    return parseFloat(mag).toFixed(1);
  }

  /* -------------------------------------------------- */
  /*  Public API                                         */
  /* -------------------------------------------------- */

  /**
   * Initialize Socket.io connection and event listeners
   */
  function init() {
    // Cache DOM references
    elStatus     = document.getElementById('connection-status');
    elStatusDot  = elStatus ? elStatus.querySelector('.status-dot') : null;
    elStatusText = elStatus ? elStatus.querySelector('.status-text') : null;
    elAlertBar   = document.getElementById('alert-bar');
    elAlertText  = document.getElementById('alert-text');
    elAlertClose = document.getElementById('alert-close');
    elSimCount   = document.getElementById('sim-count');

    // Close button
    if (elAlertClose) {
      elAlertClose.addEventListener('click', hideAlert);
    }

    // Connect to Socket.io
    try {
      socket = io(window.location.origin, {
        reconnection: true,
        reconnectionAttempts: Infinity,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        timeout: 10000,
        transports: ['websocket', 'polling']
      });
    } catch (err) {
      console.warn('Socket.io tidak tersedia:', err);
      setStatus('disconnected', 'Offline');
      return;
    }

    // --- Connection Events ---
    socket.on('connect', function () {
      console.log('🟢 Socket.io terhubung:', socket.id);
      setStatus('connected', 'Terhubung');
    });

    socket.on('disconnect', function (reason) {
      console.warn('🔴 Socket.io terputus:', reason);
      setStatus('disconnected', 'Terputus');
    });

    socket.on('reconnect_attempt', function (attempt) {
      console.log('🟡 Mencoba menyambungkan kembali... (' + attempt + ')');
      setStatus('connecting', 'Menyambungkan... (' + attempt + ')');
    });

    socket.on('reconnect', function (attempt) {
      console.log('🟢 Berhasil terhubung kembali setelah ' + attempt + ' percobaan');
      setStatus('connected', 'Terhubung');
    });

    socket.on('reconnect_failed', function () {
      setStatus('disconnected', 'Gagal terhubung');
    });

    socket.on('connect_error', function (err) {
      console.warn('Koneksi error:', err.message);
      setStatus('disconnected', 'Error koneksi');
    });

    // --- Earthquake Events ---
    socket.on('new-earthquake', function (data) {
      handleNewEarthquake(data);
    });

    // Earthquake alert (e.g. tsunami warning)
    socket.on('earthquake-alert', function (data) {
      handleEarthquakeAlert(data);
    });
  }

  /**
   * Handle incoming new earthquake data
   */
  function handleNewEarthquake(data) {
    if (!data) return;

    var mag = parseFloat(data.magnitude) || 0;
    var location = data.location || data.lokasi || data.wilayah || 'Wilayah tidak diketahui';
    var lat = parseFloat(data.lat || data.latitude) || 0;
    var lng = parseFloat(data.lng || data.longitude) || 0;

    // 1. Add marker with animation
    if (window.MapModule) {
      window.MapModule.addEarthquakeMarker(data, true);
    }

    // 2. Add heatmap point
    if (window.HeatmapModule) {
      window.HeatmapModule.addPoint(lat, lng, mag / 10);
    }

    // 3. Show alert notification
    var severity = 'info';
    var alertMessage = '🔔 Gempa M' + formatMag(mag) + ' terdeteksi di ' + location;

    if (mag >= 5.0) {
      severity = 'warning';
      alertMessage = '⚠️ PERINGATAN: Gempa M' + formatMag(mag) + ' di ' + location + ' — Kedalaman ' + (data.depth || data.kedalaman || '?') + ' km';
    }

    showAlert(alertMessage, severity);

    // 4. Update history table
    if (window.HistoryModule) {
      window.HistoryModule.addRow(data);
    }

    // 5. Update sim counter
    updateSimCount();

    // 6. Fly to large quakes
    if (mag >= 5.0 && window.MapModule) {
      window.MapModule.flyToQuake(lat, lng);
    }

    console.log('📌 Gempa baru: M' + formatMag(mag) + ' di ' + location);
  }

  /**
   * Handle earthquake alert (tsunami, etc.)
   */
  function handleEarthquakeAlert(data) {
    if (!data) return;

    var message = data.message || data.pesan || 'Peringatan dini gempa dan tsunami!';
    showAlert('🌊 PERINGATAN TSUNAMI: ' + message, 'warning');

    // Keep alert visible longer for critical alerts
    if (alertTimeout) {
      clearTimeout(alertTimeout);
    }
    alertTimeout = setTimeout(function () {
      hideAlert();
    }, 30000); // 30 seconds for tsunami alerts
  }

  /**
   * Get the socket instance
   */
  function getSocket() {
    return socket;
  }

  /**
   * Get current event count
   */
  function getEventCount() {
    return eventCount;
  }

  /* -------------------------------------------------- */
  /*  Export public API                                   */
  /* -------------------------------------------------- */
  return {
    init: init,
    showAlert: showAlert,
    hideAlert: hideAlert,
    getSocket: getSocket,
    getEventCount: getEventCount
  };

})();
