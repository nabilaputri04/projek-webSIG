/**
 * PanelsModule — Tab switching, sidebar toggle, and responsive behavior
 * @module PanelsModule
 */
window.PanelsModule = (function () {
  'use strict';

  /* -------------------------------------------------- */
  /*  Private state                                      */
  /* -------------------------------------------------- */
  var sidebar = null;
  var tabButtons = [];
  var tabContents = [];
  var sidebarToggle = null;
  var isMobile = false;

  /* -------------------------------------------------- */
  /*  Helpers                                            */
  /* -------------------------------------------------- */

  /**
   * Check if we're on mobile
   */
  function checkMobile() {
    isMobile = window.innerWidth <= 768;
  }

  /**
   * Switch to a specific tab
   */
  function switchTab(tabId) {
    // Deactivate all tabs
    tabButtons.forEach(function (btn) {
      btn.classList.remove('active');
    });

    tabContents.forEach(function (content) {
      content.classList.remove('active');
    });

    // Activate the selected tab
    var targetBtn = document.querySelector('.tab-btn[data-tab="' + tabId + '"]');
    var targetContent = document.getElementById(tabId);

    if (targetBtn) {
      targetBtn.classList.add('active');
    }

    if (targetContent) {
      targetContent.classList.add('active');
    }

    // On mobile, ensure sidebar is open when switching tabs
    if (isMobile && sidebar && !sidebar.classList.contains('sidebar-open')) {
      sidebar.classList.add('sidebar-open');
    }
  }

  /**
   * Toggle sidebar visibility
   */
  function toggleSidebar() {
    if (!sidebar) return;

    if (sidebar.classList.contains('sidebar-open')) {
      sidebar.classList.remove('sidebar-open');
    } else {
      sidebar.classList.add('sidebar-open');
    }

    // Invalidate map size after sidebar animation
    setTimeout(function () {
      if (window.MapModule && window.MapModule.getMap()) {
        window.MapModule.getMap().invalidateSize({ animate: true });
      }
    }, 400);
  }

  /**
   * Close sidebar (for mobile overlay)
   */
  function closeSidebar() {
    if (!sidebar) return;
    sidebar.classList.remove('sidebar-open');

    setTimeout(function () {
      if (window.MapModule && window.MapModule.getMap()) {
        window.MapModule.getMap().invalidateSize({ animate: true });
      }
    }, 400);
  }

  /* -------------------------------------------------- */
  /*  Public API                                         */
  /* -------------------------------------------------- */

  /**
   * Initialize the panels module
   */
  function init() {
    sidebar = document.getElementById('sidebar');
    sidebarToggle = document.getElementById('sidebar-toggle');
    tabButtons = Array.prototype.slice.call(document.querySelectorAll('.tab-btn'));
    tabContents = Array.prototype.slice.call(document.querySelectorAll('.tab-content'));

    checkMobile();

    // --- Tab Switching ---
    tabButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tabId = btn.getAttribute('data-tab');
        switchTab(tabId);
      });
    });

    // --- Sidebar Toggle ---
    if (sidebarToggle) {
      sidebarToggle.addEventListener('click', function () {
        toggleSidebar();
      });
    }

    // --- Mobile: Close sidebar on map click ---
    var mapContainer = document.getElementById('map-container');
    if (mapContainer) {
      mapContainer.addEventListener('click', function () {
        if (isMobile && sidebar && sidebar.classList.contains('sidebar-open')) {
          closeSidebar();
        }
      });
    }

    // --- Resize handler ---
    var resizeTimer = null;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        checkMobile();

        // On desktop, ensure sidebar is visible
        if (!isMobile && sidebar && !sidebar.classList.contains('sidebar-open')) {
          sidebar.classList.add('sidebar-open');
        }

        // Invalidate map size
        if (window.MapModule && window.MapModule.getMap()) {
          window.MapModule.getMap().invalidateSize({ animate: false });
        }
      }, 250);
    });

    // Mobile: start with sidebar closed
    if (isMobile && sidebar) {
      sidebar.classList.remove('sidebar-open');
    }
  }

  /**
   * Programmatically open a specific tab
   */
  function openTab(tabId) {
    switchTab(tabId);

    // Ensure sidebar is open
    if (sidebar && !sidebar.classList.contains('sidebar-open')) {
      sidebar.classList.add('sidebar-open');
      setTimeout(function () {
        if (window.MapModule && window.MapModule.getMap()) {
          window.MapModule.getMap().invalidateSize({ animate: true });
        }
      }, 400);
    }
  }

  /* -------------------------------------------------- */
  /*  Export public API                                   */
  /* -------------------------------------------------- */
  return {
    init: init,
    openTab: openTab,
    toggleSidebar: toggleSidebar,
    closeSidebar: closeSidebar
  };

})();
