/**
 * hiring.js - Instant Worker Hiring Module
 * Part of Smart Construction OS
 * Handles: Worker matching, rendering dummy data lists, hiring action, urgency highlights, and history
 * Enhanced: Loading spinners, validation, animated toggling, smooth card transitions
 */

// ============ DUMMY WORKER DATA ============
var DUMMY_WORKERS = [
  { id: 'w1', name: 'Ramesh Kumar', skillKey: 'skillMason', rating: 4.8, experience: 8, available: true, pic: '👷🏾‍♂️' },
  { id: 'w2', name: 'Santosh Y.', skillKey: 'skillElectrician', rating: 4.5, experience: 5, available: false, pic: '⚡' },
  { id: 'w3', name: 'Vikram Singh', skillKey: 'skillLabor', rating: 4.2, experience: 2, available: true, pic: '👷🏽' },
  { id: 'w4', name: 'Rahul Patil', skillKey: 'skillPlumber', rating: 4.9, experience: 10, available: true, pic: '🔧' },
  { id: 'w5', name: 'Deepak M.', skillKey: 'skillCarpenter', rating: 4.0, experience: 3, available: true, pic: '🔨' },
  { id: 'w6', name: 'Anil Jadhav', skillKey: 'skillMason', rating: 4.6, experience: 6, available: true, pic: '🧱' },
  { id: 'w7', name: 'Sanjay D.', skillKey: 'skillLabor', rating: 3.8, experience: 1, available: true, pic: '👷🏾‍♂️' },
  { id: 'w8', name: 'Prakash R.', skillKey: 'skillElectrician', rating: 4.7, experience: 7, available: true, pic: '👨🏽‍🔧' }
];

var isUrgentHiring = false;

// ============ RECENTLY HIRED (LOCALSTORAGE) ============
function getRecentlyHired() {
  try {
    return JSON.parse(localStorage.getItem('smartConstructionHired')) || [];
  } catch (e) {
    return [];
  }
}

function saveRecentlyHired(workers) {
  localStorage.setItem('smartConstructionHired', JSON.stringify(workers));
}

// ============ VALIDATION HELPERS ============

/**
 * Clear all previous validation errors from the form
 */
function clearHiringValidation() {
  var errors = document.querySelectorAll('#hiringSection .field-error-msg');
  for (var i = 0; i < errors.length; i++) {
    errors[i].remove();
  }
  var errorInputs = document.querySelectorAll('#hiringSection .input-error');
  for (var j = 0; j < errorInputs.length; j++) {
    errorInputs[j].classList.remove('input-error');
  }
}

/**
 * Show inline error for a specific field
 */
function showFieldError(inputEl, message) {
  if (!inputEl) return;
  inputEl.classList.add('input-error');
  var msg = document.createElement('span');
  msg.className = 'field-error-msg';
  msg.textContent = message;
  inputEl.parentElement.appendChild(msg);
}

/**
 * Validate the hiring form and return true if valid
 */
function validateHiringForm() {
  clearHiringValidation();
  var isValid = true;

  var location = document.getElementById('hireLocation');
  if (location && !location.value.trim()) {
    showFieldError(location, 'Location is required');
    isValid = false;
  }

  var numWorkers = document.getElementById('hireNumWorkers');
  if (numWorkers && (!numWorkers.value || parseInt(numWorkers.value) < 1)) {
    showFieldError(numWorkers, 'Enter at least 1 worker');
    isValid = false;
  }

  var duration = document.getElementById('hireDuration');
  if (duration && (!duration.value || parseInt(duration.value) < 1)) {
    showFieldError(duration, 'Enter at least 1 day');
    isValid = false;
  }

  return isValid;
}

// ============ INITIALIZE ============
document.addEventListener('DOMContentLoaded', function() {
  // Setup finding workers button
  var findBtn = document.getElementById('findWorkersBtn');
  if (findBtn) {
    findBtn.addEventListener('click', handleFindWorkers);
  }

  // Setup urgency toggle with enhanced animation
  var urgNormal = document.getElementById('urgencyNormal');
  var urgUrgent = document.getElementById('urgencyUrgent');
  
  if (urgNormal && urgUrgent) {
    urgNormal.addEventListener('click', function() {
      if (!isUrgentHiring) return; // Already active
      isUrgentHiring = false;
      // Animate toggle transition
      urgNormal.style.transform = 'scale(0.92)';
      urgUrgent.style.transform = 'scale(0.92)';
      setTimeout(function() {
        urgNormal.classList.add('active');
        urgUrgent.classList.remove('active');
        urgNormal.style.transform = '';
        urgUrgent.style.transform = '';
      }, 100);
    });

    urgUrgent.addEventListener('click', function() {
      if (isUrgentHiring) return; // Already active
      isUrgentHiring = true;
      // Animate toggle transition
      urgNormal.style.transform = 'scale(0.92)';
      urgUrgent.style.transform = 'scale(0.92)';
      setTimeout(function() {
        urgUrgent.classList.add('active');
        urgNormal.classList.remove('active');
        urgNormal.style.transform = '';
        urgUrgent.style.transform = '';
      }, 100);
      // Haptic feedback
      if (navigator.vibrate) navigator.vibrate(30);
    });
  }

  // Setup filtering 
  var filterRating = document.getElementById('hireFilterRating');
  if (filterRating) {
    filterRating.addEventListener('change', renderWorkerList);
  }

  // Clear validation on input interaction
  var hiringInputs = document.querySelectorAll('#hiringSection .glass-input');
  for (var k = 0; k < hiringInputs.length; k++) {
    hiringInputs[k].addEventListener('focus', function() {
      this.classList.remove('input-error');
      var errMsg = this.parentElement.querySelector('.field-error-msg');
      if (errMsg) errMsg.remove();
    });
  }

  // Initially render recent hires if they exist
  renderRecentlyHired();
});

// ============ LOGIC ============
function handleFindWorkers() {
  // Validate first
  if (!validateHiringForm()) return;

  var findBtn = document.getElementById('findWorkersBtn');
  var loader = document.getElementById('hiringLoader');
  var results = document.getElementById('hiringResults');
  var section = document.getElementById('hiringSection');

  // Add loading state to button
  if (findBtn) {
    findBtn.classList.add('btn-loading');
    findBtn.disabled = true;
  }

  // Show loader
  if (loader) loader.style.display = 'flex';
  if (results) results.style.display = 'none';

  // Smooth scroll down to loader
  if (loader && section) {
      setTimeout(function() {
          section.scrollTo({
              top: loader.offsetTop - 100,
              behavior: 'smooth'
          });
      }, 50);
  }

  // Simulate network request loading time
  setTimeout(function() {
    // Remove button loading state
    if (findBtn) {
      findBtn.classList.remove('btn-loading');
      findBtn.disabled = false;
    }

    if (loader) loader.style.display = 'none';
    if (results) results.style.display = 'block';
    
    renderWorkerList();

    // Scroll to results
    if (results && section) {
        section.scrollTo({
            top: results.offsetTop - 60,
            behavior: 'smooth'
        });
    }

  }, 1500); 
}

function renderWorkerList() {
  var list = document.getElementById('workerList');
  if (!list) return;

  var selectedSkill = document.getElementById('hireWorkerType').value;
  var minRating = parseFloat(document.getElementById('hireFilterRating').value) || 0;

  // Filter dummy data
  var matches = DUMMY_WORKERS.filter(function(w) {
    var skillMatch = (selectedSkill === w.skillKey);
    var ratingMatch = (w.rating >= minRating);
    return skillMatch && ratingMatch;
  });

  // Sort: If urgent, sort by rating and fully available, else typical sort. Let's just push high rating up.
  matches.sort(function(a, b) {
    return b.rating - a.rating;
  });

  list.innerHTML = '';

  if (matches.length === 0) {
    list.innerHTML = '<div style="text-align:center; padding: 30px 20px; color: var(--text-muted); font-size:14px;">' + t('noTransactions') + '</div>';
    return;
  }

  for (var i = 0; i < matches.length; i++) {
    var w = matches[i];
    var expText = t('experience').replace('{x}', w.experience);

    var btnHtml = w.available 
        ? '<button class="worker-hire-btn" onclick="hireWorker(\'' + w.id + '\')">' + t('hireNow') + '</button>'
        : '<button class="worker-hire-btn booked" disabled>' + t('booked') + '</button>';

    var cardCss = isUrgentHiring && w.available ? 'worker-card urgent-card' : 'worker-card';
    var badgeHtml = isUrgentHiring && w.available 
        ? '<div class="worker-badge">' + t('urgent') + '</div>' 
        : '';

    var html = 
      '<div class="' + cardCss + '">' +
        badgeHtml +
        '<div class="worker-header">' +
          '<div class="worker-pic">' + w.pic + '</div>' +
          '<div class="worker-info">' +
            '<h4 class="worker-name">' + w.name + '</h4>' +
            '<span class="worker-skill">' + t(w.skillKey) + '</span>' +
          '</div>' +
          '<div class="worker-rating">⭐ ' + w.rating + '</div>' +
        '</div>' +
        '<div class="worker-meta">' +
          '<span>🎓 ' + expText + '</span>' +
          '<span>' + (w.available ? '🟢 ' + t('navHire') : '🔴 ' + t('booked')) + '</span>' +
        '</div>' +
        '<div class="worker-actions">' +
           btnHtml +
        '</div>' +
      '</div>';
    
    list.innerHTML += html;
  }
}

function hireWorker(workerId) {
  // Confirm
  if (!confirm(t('confirmHire'))) return;

  // Find worker
  var worker = null;
  for (var i=0; i<DUMMY_WORKERS.length; i++) {
    if (DUMMY_WORKERS[i].id === workerId) {
      worker = DUMMY_WORKERS[i];
      // Mark internally as busy
      DUMMY_WORKERS[i].available = false;
      break;
    }
  }

  if (worker) {
    // Save to recently hired
    var history = getRecentlyHired();
    // Prepend
    history.unshift({
      id: worker.id,
      name: worker.name,
      skillKey: worker.skillKey,
      pic: worker.pic,
      date: new Date().toISOString()
    });
    // Keep max 5
    if (history.length > 5) history = history.slice(0,5);
    saveRecentlyHired(history);

    // Show toast
    if (typeof showMessage === 'function') {
      showMessage(t('hiringSuccess'), 'success');
    } else {
      alert(t('hiringSuccess'));
    }

    // Haptic feedback
    if (navigator.vibrate) navigator.vibrate([30, 60, 30]);

    // Refresh UI
    renderWorkerList();
    renderRecentlyHired();
  }
}

function renderRecentlyHired() {
  var list = document.getElementById('recentlyHiredList');
  if (!list) return;

  var history = getRecentlyHired();
  list.innerHTML = '';

  if (history.length === 0) {
    list.innerHTML = '<div style="font-size:13px; color:var(--text-muted); text-align:center; padding: 20px 0;">' + t('sosNoHistory') + '</div>';
    return;
  }

  for (var i = 0; i < history.length; i++) {
    var h = history[i];
    var dateStr = '';
    try {
      var d = new Date(h.date);
      dateStr = d.toLocaleDateString();
    } catch(e) {
      dateStr = h.date;
    }

    var html = 
      '<div class="recent-worker-item">' +
        '<div class="recent-pic">' + h.pic + '</div>' +
        '<div class="recent-info">' +
          '<div class="recent-name">' + h.name + '</div>' +
          '<div class="recent-skill">' + t(h.skillKey) + ' &bull; ' + dateStr + '</div>' +
        '</div>' +
        '<button class="rehire-btn" onclick="openHiringFor(\'' + h.skillKey + '\')">Rehire</button>' +
      '</div>';
      
    list.innerHTML += html;
  }
}

function openHiringFor(skillKey) {
  var select = document.getElementById('hireWorkerType');
  if (select) select.value = skillKey;
  
  // Try to find if the section is scrolled down, scroll back up
  var section = document.getElementById('hiringSection');
  if (section) section.scrollTo({top: 0, behavior: 'smooth'});
}

// Integrate with existing switchDashboardTab
document.addEventListener('DOMContentLoaded', function() {
    var navHire = document.getElementById('navHire');
    if (navHire) {
        navHire.addEventListener('click', function() {
            if (typeof window.switchDashboardTab === 'function') {
                window.switchDashboardTab('hire');
            }
        });
    }
});
