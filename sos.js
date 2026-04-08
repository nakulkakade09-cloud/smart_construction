/**
 * sos.js - SOS Emergency System Module
 * Part of Smart Construction OS
 * Handles: SOS button, confirmation modal, geolocation,
 *          alert simulation, sound alerts, visual alerts, alert history
 */

// ============ SOS STATE ============
var sosIsActive = false;       // Whether the SOS alarm is currently active
var sosAudioCtx = null;        // Web Audio API context for alarm sound
var sosAlarmInterval = null;   // Interval ID for repeating alarm beeps
var sosFlashInterval = null;   // Interval ID for button flashing

// ============ ALERT HISTORY (localStorage) ============
function sosGetHistory() {
  try {
    return JSON.parse(localStorage.getItem('smartConstructionSOSHistory')) || [];
  } catch (e) {
    return [];
  }
}

function sosSaveHistory(history) {
  localStorage.setItem('smartConstructionSOSHistory', JSON.stringify(history));
}

// ============ SOUND ALERT (Web Audio API) ============
function sosPlayAlarmBeep() {
  try {
    if (!sosAudioCtx) {
      sosAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }

    var osc = sosAudioCtx.createOscillator();
    var gain = sosAudioCtx.createGain();

    osc.connect(gain);
    gain.connect(sosAudioCtx.destination);

    // Alarm-like tone: high frequency square wave
    osc.type = 'square';
    osc.frequency.setValueAtTime(880, sosAudioCtx.currentTime);
    osc.frequency.setValueAtTime(660, sosAudioCtx.currentTime + 0.15);
    osc.frequency.setValueAtTime(880, sosAudioCtx.currentTime + 0.3);

    gain.gain.setValueAtTime(0.3, sosAudioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, sosAudioCtx.currentTime + 0.5);

    osc.start(sosAudioCtx.currentTime);
    osc.stop(sosAudioCtx.currentTime + 0.5);
  } catch (e) {
    // Audio not supported — fail silently
  }
}

function sosStartAlarm() {
  sosPlayAlarmBeep();
  sosAlarmInterval = setInterval(sosPlayAlarmBeep, 1200);
}

function sosStopAlarm() {
  if (sosAlarmInterval) {
    clearInterval(sosAlarmInterval);
    sosAlarmInterval = null;
  }
}

// ============ VISUAL FLASH EFFECT ============
function sosStartFlash() {
  var btn = document.getElementById('sosFloatBtn');
  if (!btn) return;
  btn.classList.add('sos-flashing');
  sosFlashInterval = setInterval(function() {
    btn.classList.toggle('sos-flash-on');
  }, 400);
}

function sosStopFlash() {
  var btn = document.getElementById('sosFloatBtn');
  if (btn) {
    btn.classList.remove('sos-flashing', 'sos-flash-on');
  }
  if (sosFlashInterval) {
    clearInterval(sosFlashInterval);
    sosFlashInterval = null;
  }
}

// ============ GET USER LOCATION ============
function sosGetLocation(callback) {
  if (!navigator.geolocation) {
    callback({ error: 'sosLocationUnavailable' });
    return;
  }

  navigator.geolocation.getCurrentPosition(
    function(position) {
      callback({
        latitude: position.coords.latitude.toFixed(6),
        longitude: position.coords.longitude.toFixed(6)
      });
    },
    function(error) {
      if (error.code === 1) {
        callback({ error: 'sosLocationDenied' });
      } else {
        callback({ error: 'sosLocationUnavailable' });
      }
    },
    { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
  );
}

// ============ RENDER LOCATION ============
function sosRenderLocation(locationData) {
  var container = document.getElementById('sosLocationInfo');
  if (!container) return;

  if (locationData.error) {
    container.innerHTML =
      '<div class="sos-location-error">' +
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>' +
        '<span>' + t(locationData.error) + '</span>' +
      '</div>';
  } else {
    container.innerHTML =
      '<div class="sos-location-row">' +
        '<span class="sos-loc-label">' + t('sosLatitude') + ':</span>' +
        '<span class="sos-loc-value">' + locationData.latitude + '</span>' +
      '</div>' +
      '<div class="sos-location-row">' +
        '<span class="sos-loc-label">' + t('sosLongitude') + ':</span>' +
        '<span class="sos-loc-value">' + locationData.longitude + '</span>' +
      '</div>';
  }
}

// ============ SIMULATE ALERT NOTIFICATIONS ============
function sosSimulateAlerts(locationData) {
  var logContainer = document.getElementById('sosAlertLog');
  if (!logContainer) return;

  logContainer.innerHTML = '';

  var targets = [
    { key: 'sosSiteManager', icon: '👷', delay: 400 },
    { key: 'sosSafetyOfficer', icon: '🦺', delay: 1200 },
    { key: 'sosNearbyWorkers', icon: '👥', delay: 2000 }
  ];

  for (var i = 0; i < targets.length; i++) {
    (function(target, idx) {
      // Create pending item
      var item = document.createElement('div');
      item.className = 'sos-log-item sos-log-pending';
      item.id = 'sosLog-' + idx;
      item.innerHTML =
        '<div class="sos-log-icon">' + target.icon + '</div>' +
        '<div class="sos-log-text">' +
          '<span class="sos-log-name">' + t(target.key) + '</span>' +
          '<span class="sos-log-status sos-log-status-pending">' + t('sosNotifying') + '</span>' +
        '</div>' +
        '<div class="sos-log-spinner"></div>';
      logContainer.appendChild(item);

      // After delay, mark as notified
      setTimeout(function() {
        var el = document.getElementById('sosLog-' + idx);
        if (!el) return;
        el.className = 'sos-log-item sos-log-done';
        el.innerHTML =
          '<div class="sos-log-icon">' + target.icon + '</div>' +
          '<div class="sos-log-text">' +
            '<span class="sos-log-name">' + t(target.key) + '</span>' +
            '<span class="sos-log-status sos-log-status-done">✓ ' + t('sosNotified') + '</span>' +
          '</div>' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22c55e" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>';
      }, target.delay);
    })(targets[i], i);
  }
}

// ============ RENDER ALERT HISTORY ============
function sosRenderHistory() {
  var container = document.getElementById('sosHistoryList');
  if (!container) return;

  var history = sosGetHistory();
  container.innerHTML = '';

  if (history.length === 0) {
    container.innerHTML = '<div class="sos-no-history" data-i18n="sosNoHistory">' + t('sosNoHistory') + '</div>';
    return;
  }

  // Show latest 5, newest first
  var recent = history.slice(-5).reverse();
  for (var i = 0; i < recent.length; i++) {
    var rec = recent[i];
    var item = document.createElement('div');
    item.className = 'sos-history-item';

    var dateStr = '';
    try {
      var d = new Date(rec.timestamp);
      dateStr = d.toLocaleDateString(currentLang === 'en' ? 'en-IN' : 'hi-IN', {
        day: 'numeric', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      });
    } catch(e) {
      dateStr = rec.timestamp;
    }

    var locStr = '';
    if (rec.latitude && rec.longitude) {
      locStr = '📍 ' + rec.latitude + ', ' + rec.longitude;
    } else {
      locStr = '📍 ' + t('sosLocationUnavailable');
    }

    item.innerHTML =
      '<div class="sos-history-left">' +
        '<span class="sos-history-dot"></span>' +
        '<div>' +
          '<div class="sos-history-date">' + dateStr + '</div>' +
          '<div class="sos-history-loc">' + locStr + '</div>' +
        '</div>' +
      '</div>';

    container.appendChild(item);
  }
}

// ============ TRIGGER SOS ============
function sosTrigger() {
  sosIsActive = true;

  // Hide confirmation modal
  var modal = document.getElementById('sosModalOverlay');
  if (modal) modal.style.display = 'none';

  // Show status panel
  var statusPanel = document.getElementById('sosStatusOverlay');
  if (statusPanel) statusPanel.style.display = 'flex';

  // Start alarm sound
  sosStartAlarm();

  // Start button flashing
  sosStartFlash();

  // Vibrate if available
  if (navigator.vibrate) {
    navigator.vibrate([300, 200, 300, 200, 300]);
  }

  // Get location and render
  sosGetLocation(function(locData) {
    sosRenderLocation(locData);

    // Save to history
    var history = sosGetHistory();
    history.push({
      timestamp: new Date().toISOString(),
      latitude: locData.latitude || null,
      longitude: locData.longitude || null
    });
    sosSaveHistory(history);

    // Update history display
    sosRenderHistory();
  });

  // Simulate alert notifications
  sosSimulateAlerts();

  // Update translations for the panel
  if (typeof updateAllTranslations === 'function') {
    updateAllTranslations();
  }
}

// ============ DISMISS SOS ============
function sosDismiss() {
  sosIsActive = false;

  // Stop alarm
  sosStopAlarm();

  // Stop flashing
  sosStopFlash();

  // Hide status panel
  var statusPanel = document.getElementById('sosStatusOverlay');
  if (statusPanel) statusPanel.style.display = 'none';
}

// ============ SHOW/HIDE SOS BUTTON ============
function sosShowButton() {
  var btn = document.getElementById('sosFloatBtn');
  if (btn) btn.style.display = 'flex';
}

function sosHideButton() {
  var btn = document.getElementById('sosFloatBtn');
  if (btn) btn.style.display = 'none';
  sosDismiss(); // Also dismiss any active alert
}

// ============ INITIALIZATION ============
document.addEventListener('DOMContentLoaded', function() {
  var sosBtn = document.getElementById('sosFloatBtn');
  var modalOverlay = document.getElementById('sosModalOverlay');
  var confirmBtn = document.getElementById('sosConfirmBtn');
  var cancelBtn = document.getElementById('sosCancelBtn');
  var statusClose = document.getElementById('sosStatusClose');
  var closePanel = document.getElementById('sosClosePanel');

  // SOS Button click → show confirmation modal
  if (sosBtn) {
    sosBtn.addEventListener('click', function() {
      if (sosIsActive) {
        // If already active, show the status panel again
        var statusPanel = document.getElementById('sosStatusOverlay');
        if (statusPanel) statusPanel.style.display = 'flex';
        return;
      }
      if (modalOverlay) modalOverlay.style.display = 'flex';
    });
  }

  // Confirm → trigger SOS
  if (confirmBtn) {
    confirmBtn.addEventListener('click', function() {
      sosTrigger();
    });
  }

  // Cancel → hide modal
  if (cancelBtn) {
    cancelBtn.addEventListener('click', function() {
      if (modalOverlay) modalOverlay.style.display = 'none';
    });
  }

  // Close status panel
  if (statusClose) {
    statusClose.addEventListener('click', sosDismiss);
  }
  if (closePanel) {
    closePanel.addEventListener('click', sosDismiss);
  }

  // Close modal on overlay click
  if (modalOverlay) {
    modalOverlay.addEventListener('click', function(e) {
      if (e.target === modalOverlay) {
        modalOverlay.style.display = 'none';
      }
    });
  }

  // Make functions available globally for app.js integration
  window.sosShowButton = sosShowButton;
  window.sosHideButton = sosHideButton;
});
