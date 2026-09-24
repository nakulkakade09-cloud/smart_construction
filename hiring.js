/**
 * hiring.js - Instant Worker Hiring Module
 * Part of Smart Construction OS
 * Connected to backend API - real workers from MongoDB
 * Handles: Worker matching, rendering, hiring action, urgency, booking modal, history
 */

// ============ WORKER DATA (from backend) ============
var LOADED_WORKERS = []; // Workers loaded from backend
var isUrgentHiring = false;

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
      if (!isUrgentHiring) return;
      isUrgentHiring = false;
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
      if (isUrgentHiring) return;
      isUrgentHiring = true;
      urgNormal.style.transform = 'scale(0.92)';
      urgUrgent.style.transform = 'scale(0.92)';
      setTimeout(function() {
        urgUrgent.classList.add('active');
        urgNormal.classList.remove('active');
        urgNormal.style.transform = '';
        urgUrgent.style.transform = '';
      }, 100);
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

  // Fetch real workers from backend
  var selectedSkill = document.getElementById('hireWorkerType').value;
  
  apiGetWorkers({ skill: selectedSkill }).then(function(result) {
    // Remove button loading state
    if (findBtn) {
      findBtn.classList.remove('btn-loading');
      findBtn.disabled = false;
    }

    if (loader) loader.style.display = 'none';
    if (results) results.style.display = 'block';
    
    if (result.success && result.workers) {
      LOADED_WORKERS = result.workers.map(function(w) {
        return {
          id: w.userId ? w.userId._id : w._id,
          odataId: w._id,
          name: w.name || (w.userId ? w.userId.name : 'Worker'),
          skillKey: (w.skills && w.skills.length > 0) ? w.skills[0] : selectedSkill,
          rating: w.rating || 4.0,
          experience: w.experience || 0,
          available: w.availability !== false,
          pic: w.profilePic || '👷',
          prices: w.prices || [],
          location: w.location || '',
        };
      });
    } else {
      LOADED_WORKERS = [];
    }

    renderWorkerList();

    // Scroll to results
    if (results && section) {
        section.scrollTo({
            top: results.offsetTop - 60,
            behavior: 'smooth'
        });
    }
  }).catch(function() {
    if (findBtn) {
      findBtn.classList.remove('btn-loading');
      findBtn.disabled = false;
    }
    if (loader) loader.style.display = 'none';
    LOADED_WORKERS = [];
    renderWorkerList();
  });
}

function getWorkerPriceInfo(worker) {
  // Check if worker has prices from backend
  if (worker.prices && worker.prices.length > 0) {
    for (var i = 0; i < worker.prices.length; i++) {
      if (worker.prices[i].serviceId === worker.skillKey) {
        return worker.prices[i];
      }
    }
    return worker.prices[0];
  }

  // Fallback pricing for display
  var defaultPrices = {
    skillMason: { price: 800, priceType: 'fixed', unit: 'per_day' },
    skillElectrician: { price: 500, priceType: 'fixed', unit: 'per_visit' },
    skillPlumber: { price: 500, priceType: 'fixed', unit: 'per_visit' },
    skillCarpenter: { price: 750, priceType: 'negotiable', unit: 'per_day' },
    skillLabor: { price: 450, priceType: 'fixed', unit: 'per_day' }
  };
  return defaultPrices[worker.skillKey] || null;
}

var pendingHireWorkerId = null;
var pendingHireWorker = null;

function showBookingModal(workerId) {
  var worker = null;
  for (var i = 0; i < LOADED_WORKERS.length; i++) {
    if (LOADED_WORKERS[i].id === workerId) {
      worker = LOADED_WORKERS[i];
      break;
    }
  }
  if (!worker) return;

  pendingHireWorkerId = workerId;
  pendingHireWorker = worker;
  var priceInfo = getWorkerPriceInfo(worker);

  var modal = document.getElementById('bookingModalOverlay');
  var nameEl = document.getElementById('bookingWorkerName');
  var serviceEl = document.getElementById('bookingServiceName');
  var priceEl = document.getElementById('bookingPrice');
  var priceTypeEl = document.getElementById('bookingPriceType');
  var totalEl = document.getElementById('bookingTotalAmount');

  if (nameEl) nameEl.textContent = worker.name;
  if (serviceEl) serviceEl.textContent = t(worker.skillKey);

  if (priceInfo) {
    var unitStr = (typeof UNIT_KEYS !== 'undefined' && UNIT_KEYS[priceInfo.unit]) ? t(UNIT_KEYS[priceInfo.unit]) : (priceInfo.unit || '');
    var formattedPrice = '₹' + Number(priceInfo.price).toLocaleString('en-IN') + ' (' + unitStr + ')';
    if (priceEl) priceEl.textContent = formattedPrice;
    if (priceTypeEl) priceTypeEl.textContent = priceInfo.priceType === 'fixed' ? t('priceTypeFixed') : t('priceTypeNegotiable');
    if (totalEl) totalEl.textContent = '₹' + Number(priceInfo.price).toLocaleString('en-IN');
  } else {
    if (priceEl) priceEl.textContent = t('negotiableTag');
    if (priceTypeEl) priceTypeEl.textContent = t('negotiableTag');
    if (totalEl) totalEl.textContent = t('negotiableTag');
  }

  if (modal) modal.style.display = 'flex';
}

function hideBookingModal() {
  var modal = document.getElementById('bookingModalOverlay');
  if (modal) modal.style.display = 'none';
  pendingHireWorkerId = null;
  pendingHireWorker = null;
}

function confirmHiring() {
  if (!pendingHireWorkerId || !pendingHireWorker) return;
  var worker = pendingHireWorker;
  hideBookingModal();
  executeHire(worker);
}

function renderWorkerList() {
  var list = document.getElementById('workerList');
  if (!list) return;

  var selectedSkill = document.getElementById('hireWorkerType').value;
  var minRating = parseFloat(document.getElementById('hireFilterRating').value) || 0;

  // Filter loaded workers
  var matches = LOADED_WORKERS.filter(function(w) {
    var skillMatch = (selectedSkill === w.skillKey) || !w.skillKey;
    var ratingMatch = (w.rating >= minRating);
    return skillMatch && ratingMatch;
  });

  // Sort by rating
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
        ? '<button class="worker-hire-btn" onclick="showBookingModal(\'' + w.id + '\')">' + t('hireNow') + '</button>'
        : '<button class="worker-hire-btn booked" disabled>' + t('booked') + '</button>';

    var cardCss = isUrgentHiring && w.available ? 'worker-card urgent-card' : 'worker-card';
    var badgeHtml = isUrgentHiring && w.available 
        ? '<div class="worker-badge">' + t('urgent') + '</div>' 
        : '';

    var priceInfo = getWorkerPriceInfo(w);
    var priceBadgeHtml = '';
    if (priceInfo) {
      var unitStr = (typeof UNIT_KEYS !== 'undefined' && UNIT_KEYS[priceInfo.unit]) ? t(UNIT_KEYS[priceInfo.unit]) : (priceInfo.unit || '');
      if (priceInfo.priceType === 'fixed') {
        priceBadgeHtml = '<div class="worker-price-badge price-fixed"><span class="price-tag-icon">🏷️</span> <span class="price-amount">₹' + Number(priceInfo.price).toLocaleString('en-IN') + '</span> <span class="price-unit">/ ' + unitStr + '</span></div>';
      } else {
        priceBadgeHtml = '<div class="worker-price-badge price-negotiable"><span class="price-tag-icon">🏷️</span> <span class="price-amount">' + t('startsFrom') + ' ₹' + Number(priceInfo.price).toLocaleString('en-IN') + '</span> <span class="price-unit">/ ' + unitStr + '</span></div>';
      }
    } else {
      priceBadgeHtml = '<div class="worker-price-badge price-negotiable"><span class="price-tag-icon">💬</span> <span class="price-amount">' + t('negotiableTag') + '</span></div>';
    }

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
        '<div style="margin-top:6px;">' + priceBadgeHtml + '</div>' +
        '<div class="worker-actions">' +
           btnHtml +
        '</div>' +
      '</div>';
    
    list.innerHTML += html;
  }
}

function hireWorker(workerId) {
  showBookingModal(workerId);
}

function executeHire(worker) {
  if (!worker) return;

  // Get form data
  var location = document.getElementById('hireLocation') ? document.getElementById('hireLocation').value.trim() : '';
  var duration = document.getElementById('hireDuration') ? parseInt(document.getElementById('hireDuration').value) : 1;
  var numWorkers = document.getElementById('hireNumWorkers') ? parseInt(document.getElementById('hireNumWorkers').value) : 1;
  var workerType = document.getElementById('hireWorkerType') ? document.getElementById('hireWorkerType').value : '';
  var startDate = document.getElementById('hireDate') ? document.getElementById('hireDate').value : '';

  var priceInfo = getWorkerPriceInfo(worker);

  var hiringData = {
    workerId: worker.id, // MongoDB User _id
    jobTitle: t(workerType) || workerType,
    workDescription: t(workerType) || workerType,
    workerType: workerType,
    location: location,
    startDate: startDate || new Date().toISOString(),
    duration: duration,
    paymentType: priceInfo ? priceInfo.priceType : 'fixed',
    fixedPrice: priceInfo ? priceInfo.price : 0,
    dailyRate: priceInfo ? priceInfo.price : 0,
    urgency: isUrgentHiring ? 'urgent' : 'normal',
    numWorkers: numWorkers,
  };

  // Send to backend
  apiCreateHiring(hiringData).then(function(result) {
    if (result.success) {
      // Show success toast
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
      loadContractorHiringHistory();
    } else {
      alert(result.message || 'Error sending hiring request');
    }
  }).catch(function() {
    alert('Error connecting to server');
  });
}

function renderRecentlyHired() {
  var list = document.getElementById('recentlyHiredList');
  if (!list) return;

  // Fetch from backend
  apiGetContractorHiringRequests().then(function(result) {
    list.innerHTML = '';

    if (!result.success || !result.requests || result.requests.length === 0) {
      list.innerHTML = '<div style="font-size:13px; color:var(--text-muted); text-align:center; padding: 20px 0;">' + t('sosNoHistory') + '</div>';
      return;
    }

    // Show last 5
    var recent = result.requests.slice(0, 5);
    for (var i = 0; i < recent.length; i++) {
      var h = recent[i];
      var workerName = h.workerId ? h.workerId.name : 'Worker';
      var skillKey = h.workerType || 'skillLabor';
      var pic = (h.workerProfile && h.workerProfile.profilePic) ? h.workerProfile.profilePic : '👷';
      var dateStr = '';
      try {
        dateStr = new Date(h.createdAt).toLocaleDateString();
      } catch(e) {
        dateStr = '';
      }

      var statusBadge = '';
      if (h.status === 'pending') statusBadge = '<span style="color:#f59e0b; font-size:11px;">⏳ Pending</span>';
      else if (h.status === 'accepted') statusBadge = '<span style="color:#22c55e; font-size:11px;">✅ Accepted</span>';
      else if (h.status === 'rejected') statusBadge = '<span style="color:#ef4444; font-size:11px;">❌ Rejected</span>';
      else if (h.status === 'cancelled') statusBadge = '<span style="color:#94a3b8; font-size:11px;">🚫 Cancelled</span>';
      else if (h.status === 'completed') statusBadge = '<span style="color:#22c55e; font-size:11px;">✓ Completed</span>';

      var html = 
        '<div class="recent-worker-item">' +
          '<div class="recent-pic">' + pic + '</div>' +
          '<div class="recent-info">' +
            '<div class="recent-name">' + workerName + '</div>' +
            '<div class="recent-skill">' + t(skillKey) + ' &bull; ' + dateStr + '</div>' +
            '<div>' + statusBadge + '</div>' +
          '</div>' +
          '<button class="rehire-btn" onclick="openHiringFor(\'' + skillKey + '\')">Rehire</button>' +
        '</div>';
        
      list.innerHTML += html;
    }
  }).catch(function() {
    list.innerHTML = '<div style="font-size:13px; color:var(--text-muted); text-align:center; padding: 20px 0;">' + t('sosNoHistory') + '</div>';
  });
}

// ============ CONTRACTOR HIRING HISTORY ============
function loadContractorHiringHistory() {
  var container = document.getElementById('contractorHiringHistory');
  if (!container) return;

  apiGetContractorHiringRequests().then(function(result) {
    container.innerHTML = '';

    if (!result.success || !result.requests || result.requests.length === 0) {
      container.innerHTML = '<div style="font-size:13px; color:var(--text-muted); text-align:center; padding: 20px 0;">No hiring history</div>';
      return;
    }

    for (var i = 0; i < result.requests.length; i++) {
      var h = result.requests[i];
      var workerName = h.workerId ? h.workerId.name : 'Worker';
      var skillKey = h.workerType || 'skillLabor';
      var pic = (h.workerProfile && h.workerProfile.profilePic) ? h.workerProfile.profilePic : '👷';
      var dateStr = '';
      try { dateStr = new Date(h.createdAt).toLocaleDateString(); } catch(e) {}

      var statusBadge = '';
      if (h.status === 'pending') statusBadge = '<span style="background:rgba(245,158,11,0.15); color:#f59e0b; padding:2px 8px; border-radius:6px; font-size:11px; font-weight:600;">⏳ Pending</span>';
      else if (h.status === 'accepted') statusBadge = '<span style="background:rgba(34,197,94,0.15); color:#22c55e; padding:2px 8px; border-radius:6px; font-size:11px; font-weight:600;">✅ Accepted</span>';
      else if (h.status === 'rejected') statusBadge = '<span style="background:rgba(239,68,68,0.15); color:#ef4444; padding:2px 8px; border-radius:6px; font-size:11px; font-weight:600;">❌ Rejected</span>';
      else if (h.status === 'cancelled') statusBadge = '<span style="background:rgba(148,163,184,0.15); color:#94a3b8; padding:2px 8px; border-radius:6px; font-size:11px; font-weight:600;">🚫 Cancelled</span>';
      else if (h.status === 'completed') statusBadge = '<span style="background:rgba(34,197,94,0.15); color:#22c55e; padding:2px 8px; border-radius:6px; font-size:11px; font-weight:600;">✓ Completed</span>';

      var cancelBtn = '';
      if (h.status === 'pending') {
        cancelBtn = '<button class="rehire-btn hiring-cancel-btn" data-id="' + h._id + '" style="background:#ef4444; color:#fff; border:none;">Cancel</button>';
      }

      var html = 
        '<div class="recent-worker-item">' +
          '<div class="recent-pic">' + pic + '</div>' +
          '<div class="recent-info">' +
            '<div class="recent-name">' + workerName + '</div>' +
            '<div class="recent-skill">' + t(skillKey) + ' &bull; ' + (h.location || '') + ' &bull; ' + dateStr + '</div>' +
            '<div style="margin-top:4px;">' + statusBadge + '</div>' +
          '</div>' +
          cancelBtn +
        '</div>';
        
      container.innerHTML += html;
    }

    // Attach cancel handlers
    var cancelBtns = container.querySelectorAll('.hiring-cancel-btn');
    for (var c = 0; c < cancelBtns.length; c++) {
      cancelBtns[c].addEventListener('click', function() {
        var id = this.getAttribute('data-id');
        if (confirm('Cancel this hiring request?')) {
          apiCancelHiring(id).then(function(result) {
            if (result.success) {
              loadContractorHiringHistory();
              renderRecentlyHired();
            }
          });
        }
      });
    }
  }).catch(function() {
    container.innerHTML = '<div style="font-size:13px; color:var(--text-muted); text-align:center; padding: 20px 0;">No hiring history</div>';
  });
}

function openHiringFor(skillKey) {
  var select = document.getElementById('hireWorkerType');
  if (select) select.value = skillKey;
  
  var section = document.getElementById('hiringSection');
  if (section) section.scrollTo({top: 0, behavior: 'smooth'});
}

// Integrate with existing switchDashboardTab and booking modal
document.addEventListener('DOMContentLoaded', function() {
    var navHire = document.getElementById('navHire');
    if (navHire) {
        navHire.addEventListener('click', function() {
            if (typeof window.switchDashboardTab === 'function') {
                window.switchDashboardTab('hire');
            }
            // Load contractor hiring history when tab opens
            loadContractorHiringHistory();
        });
    }

    var confirmBtn = document.getElementById('bookingConfirmBtn');
    if (confirmBtn) {
        confirmBtn.addEventListener('click', confirmHiring);
    }
    var cancelBtn = document.getElementById('bookingCancelBtn');
    if (cancelBtn) {
        cancelBtn.addEventListener('click', hideBookingModal);
    }
    var overlay = document.getElementById('bookingModalOverlay');
    if (overlay) {
        overlay.addEventListener('click', function(e) {
            if (e.target === overlay) hideBookingModal();
        });
    }
});
