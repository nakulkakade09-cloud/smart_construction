/**
 * app.js - Smart Construction OS Application Logic
 * Connected to backend API with JWT authentication
 */

// ============ STATE ============
var selectedRole = null;
var currentScreen = 'screenRoleSelect';
var isRegisterMode = false;
var currentUserId = null; // Track logged-in user's MongoDB _id

// ============ INITIALIZATION ============
document.addEventListener('DOMContentLoaded', function () {
  // Initialize language from localStorage
  setLanguage(currentLang);

  // Create background particles
  createParticles();

  // ---- Language dropdown: close on outside click ----
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.lang-selector')) {
      var langDd = document.getElementById('langDropdown');
      if (langDd) langDd.classList.remove('open');
    }
  });

  // ---- Role card clicks ----
  document.getElementById('roleWorker').addEventListener('click', function () { selectRole('worker'); });
  document.getElementById('roleContractor').addEventListener('click', function () { selectRole('contractor'); });
  document.getElementById('roleBuilder').addEventListener('click', function () { selectRole('builder'); });

  // ---- Back button ----
  document.getElementById('backBtn').addEventListener('click', goBack);

  // ---- Action (login/register) button ----
  document.getElementById('actionBtn').addEventListener('click', handleAction);

  // ---- Switch mode button ----
  document.getElementById('switchModeBtn').addEventListener('click', toggleMode);

  // ---- Toggle password visibility ----
  document.getElementById('togglePass1').addEventListener('click', function () {
    var inp = document.getElementById('inputPassword');
    inp.type = inp.type === 'password' ? 'text' : 'password';
  });

  // ---- Logout ----
  document.getElementById('logoutBtn').addEventListener('click', goToHome);

  // Entrance animation
  animateEntrance();
});

// ============ PARTICLES ============
function createParticles() {
  var container = document.getElementById('particles');
  var count = window.innerWidth < 768 ? 12 : 25;

  for (var i = 0; i < count; i++) {
    var p = document.createElement('div');
    p.className = 'particle';
    p.style.left = (Math.random() * 100) + '%';
    p.style.top = (Math.random() * 100) + '%';
    var size = 2 + Math.random() * 3;
    p.style.width = size + 'px';
    p.style.height = size + 'px';
    p.style.animationDelay = (Math.random() * 6) + 's';
    p.style.animationDuration = (5 + Math.random() * 8) + 's';
    container.appendChild(p);
  }
}

// ============ ANIMATIONS ============
function animateEntrance() {
  var topBar = document.getElementById('topBar');
  setTimeout(function () { topBar.classList.add('visible'); }, 100);

  var hero = document.querySelector('.hero-section');
  if (hero) setTimeout(function () { hero.classList.add('visible'); }, 300);

  var cards = document.querySelectorAll('.role-card');
  for (var i = 0; i < cards.length; i++) {
    (function (idx) {
      setTimeout(function () { cards[idx].classList.add('visible'); }, 500 + idx * 150);
    })(i);
  }
}

function animateScreenChildren(screenId) {
  var screen = document.getElementById(screenId);
  if (!screen) return;
  var items = screen.querySelectorAll('.login-section > *, .dashboard-welcome > *');
  for (var i = 0; i < items.length; i++) {
    (function (el, idx) {
      el.style.opacity = '0';
      el.style.transform = 'translateY(20px)';
      setTimeout(function () {
        el.style.transition = 'all 0.5s cubic-bezier(0.16,1,0.3,1)';
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
      }, 80 + idx * 80);
    })(items[i], i);
  }
}

// ============ NAVIGATION ============
function switchScreen(from, to) {
  var fromEl = document.getElementById(from);
  var toEl = document.getElementById(to);
  if (!fromEl || !toEl) return;

  fromEl.classList.add('exit');
  fromEl.classList.remove('active');

  setTimeout(function () {
    fromEl.classList.remove('exit');
    toEl.classList.add('active');
    currentScreen = to;
    animateScreenChildren(to);
  }, 350);
}

// ============ ROLE SELECTION ============
function selectRole(role) {
  selectedRole = role;

  var card = document.getElementById('role' + role.charAt(0).toUpperCase() + role.slice(1));
  card.classList.add('selected');
  if (navigator.vibrate) navigator.vibrate(30);

  updateRoleBadge(role);

  setTimeout(function () {
    switchScreen('screenRoleSelect', 'screenLogin');
    card.classList.remove('selected');
  }, 250);
}

function updateRoleBadge(role) {
  var badgeIcon = document.getElementById('badgeIcon');
  var badgeLabel = document.getElementById('badgeLabel');
  var badge = document.getElementById('selectedRoleBadge');

  var icons = {
    worker: '🪖',
    contractor: '📋',
    builder: '🏗️'
  };
  var roleKeys = { worker: 'roleWorker', contractor: 'roleContractor', builder: 'roleBuilder' };

  badgeIcon.textContent = icons[role];
  badgeLabel.textContent = t(roleKeys[role]);
  badge.className = 'selected-role-badge badge-' + role;
}

function updateDashboardRole() {
  var dashRole = document.getElementById('dashboardRole');
  if (!dashRole || !selectedRole) return;
  var roleKeys = { worker: 'roleWorker', contractor: 'roleContractor', builder: 'roleBuilder' };
  dashRole.textContent = t('loggedAs', { ROLE: t(roleKeys[selectedRole]) });
}

// ============ GO BACK ============
function goBack() {
  clearForm();
  switchScreen('screenLogin', 'screenRoleSelect');

  // Re-animate role cards
  setTimeout(function () {
    var cards = document.querySelectorAll('.role-card');
    for (var i = 0; i < cards.length; i++) {
      (function (c, idx) {
        c.classList.remove('visible');
        setTimeout(function () { c.classList.add('visible'); }, 80 + idx * 120);
      })(cards[i], i);
    }
  }, 350);
}

// ============ TOGGLE LOGIN / REGISTER ============
function toggleMode() {
  isRegisterMode = !isRegisterMode;
  var nameGroup = document.getElementById('nameGroup');
  var confirmPassGroup = document.getElementById('confirmPassGroup');
  var titleEl = document.getElementById('loginTitle');
  var subtitleEl = document.getElementById('loginSubtitle');
  var btnText = document.getElementById('btnText');
  var switchBtn = document.getElementById('switchModeBtn');

  clearMessage();

  if (isRegisterMode) {
    nameGroup.style.display = 'flex';
    confirmPassGroup.style.display = 'flex';
    titleEl.setAttribute('data-i18n', 'registerTitle');
    subtitleEl.setAttribute('data-i18n', 'registerSubtitle');
    btnText.setAttribute('data-i18n', 'register');
    switchBtn.setAttribute('data-i18n', 'switchToLogin');
  } else {
    nameGroup.style.display = 'none';
    confirmPassGroup.style.display = 'none';
    titleEl.setAttribute('data-i18n', 'loginTitle');
    subtitleEl.setAttribute('data-i18n', 'loginSubtitle');
    btnText.setAttribute('data-i18n', 'login');
    switchBtn.setAttribute('data-i18n', 'switchToRegister');
  }

  // Re-apply translations immediately
  updateAllTranslations();
}

// ============ HANDLE LOGIN / REGISTER ============
function handleAction() {
  var userId = document.getElementById('inputUserId').value.trim();
  var password = document.getElementById('inputPassword').value;
  var actionBtn = document.getElementById('actionBtn');
  var btnText = document.getElementById('btnText');
  var btnLoader = document.getElementById('btnLoader');

  clearMessage();

  // Validate
  if (!userId) { showMessage(t('errorIdRequired'), 'error'); shakeEl(document.getElementById('inputUserId').parentElement); return; }
  if (isRegisterMode) {
    var name = document.getElementById('inputName').value.trim();
    var confirmPass = document.getElementById('inputConfirmPassword').value;
    if (!name) { showMessage(t('errorNameRequired'), 'error'); return; }
    if (password.length < 4) { showMessage(t('errorPasswordShort'), 'error'); return; }
    if (password !== confirmPass) { showMessage(t('errorPasswordMismatch'), 'error'); return; }

    // Register via API
    actionBtn.classList.add('loading');
    btnText.style.opacity = '0';
    btnLoader.classList.add('visible');

    apiRegister(userId, password, name, selectedRole).then(function(result) {
      actionBtn.classList.remove('loading');
      btnText.style.opacity = '1';
      btnLoader.classList.remove('visible');

      if (result.success) {
        showMessage(t('successRegistered'), 'success');
        // Switch to login mode
        setTimeout(function () { toggleMode(); }, 1200);
      } else {
        if (result.networkError) {
          showMessage(t('errorServerConnection'), 'error');
        } else {
          showMessage(t(result.errorKey || 'errorUserExists'), 'error');
        }
      }
    });
  } else {
    // Login
    if (!password) { showMessage(t('errorPasswordRequired'), 'error'); return; }

    actionBtn.classList.add('loading');
    btnText.style.opacity = '0';
    btnLoader.classList.add('visible');

    apiLogin(userId, password).then(function(result) {
      actionBtn.classList.remove('loading');
      btnText.style.opacity = '1';
      btnLoader.classList.remove('visible');

      if (result.success) {
        // Update dashboard
        var dashUser = document.getElementById('dashboardUsername');
        dashUser.textContent = result.user.name || userId;
        currentUserId = result.user._id; // Store MongoDB _id
        selectedRole = result.user.role; // Use role from server
        updateDashboardRole();

        // Reveal correct dashboard section based on role
        var workerSection = document.getElementById('workerDashboardSection');
        var contractorSection = document.getElementById('contractorDashboardSection');
        var cashFlowSection = document.getElementById('cashFlowSection');
        var bottomNav = document.getElementById('bottomNav');
        var navInvoices = document.getElementById('navInvoices');
        var navHire = document.getElementById('navHire');
        var navPricing = document.getElementById('navPricing');
        var dashContent = document.querySelector('.dashboard-content');

        // Hide cash flow by default
        if (cashFlowSection) cashFlowSection.style.display = 'none';

        if (workerSection && contractorSection) {
          if (selectedRole === 'worker') {
            workerSection.style.display = 'block';
            contractorSection.style.display = 'none';
            // Load saved history from backend
            if (typeof renderFinanceHistory === 'function') {
              renderFinanceHistory();
            }
            // Hide invoices and hire tabs for workers
            if (navInvoices) navInvoices.style.display = 'none';
            if (navHire) navHire.style.display = 'none';
            // Show pricing tab for workers
            if (navPricing) navPricing.style.display = 'flex';
            // Render worker prices
            if (typeof renderWorkerPrices === 'function') renderWorkerPrices();
            // Load worker hiring requests
            if (typeof loadWorkerHiringRequests === 'function') loadWorkerHiringRequests();
          } else {
            workerSection.style.display = 'none';
            contractorSection.style.display = 'block';
            if (typeof renderInvoices === 'function') {
              renderInvoices();
            }
            // Show invoices and hire tabs for contractor/builder
            if (navInvoices) navInvoices.style.display = 'flex';
            if (navHire) navHire.style.display = 'flex';
            // Hide pricing tab for non-workers
            if (navPricing) navPricing.style.display = 'none';
          }
        }

        // Show bottom nav
        if (bottomNav) bottomNav.style.display = 'flex';
        // Add padding for bottom nav
        if (dashContent) dashContent.classList.add('dashboard-content-with-nav');
        // Reset nav to dashboard tab
        if (typeof window.switchDashboardTab === 'function') {
          window.switchDashboardTab('dashboard');
        } else {
          var navDash = document.getElementById('navDashboard');
          var navCF = document.getElementById('navCashFlow');
          if (navDash) navDash.classList.add('active');
          if (navCF) navCF.classList.remove('active');
          if (navInvoices) navInvoices.classList.remove('active');
          if (navHire) navHire.classList.remove('active');
        }

        if (navigator.vibrate) navigator.vibrate([30, 80, 30]);
        // Show SOS button
        if (typeof sosShowButton === 'function') sosShowButton();
        switchScreen('screenLogin', 'screenDashboard');
      } else {
        if (result.networkError) {
          showMessage(t('errorServerConnection'), 'error');
        } else {
          showMessage(t(result.errorKey || 'errorInvalidLogin'), 'error');
        }
        shakeEl(document.querySelector('.login-section'));
      }
    });
  }
}

// ============ MESSAGES ============
function showMessage(text, type) {
  var el = document.getElementById('formMessage');
  el.textContent = text;
  el.className = 'form-message ' + (type || '');
  el.style.display = 'block';
}

function clearMessage() {
  var el = document.getElementById('formMessage');
  el.textContent = '';
  el.style.display = 'none';
  el.className = 'form-message';
}

// ============ HELPERS ============
function clearForm() {
  document.getElementById('inputUserId').value = '';
  document.getElementById('inputPassword').value = '';
  document.getElementById('inputName').value = '';
  document.getElementById('inputConfirmPassword').value = '';
  clearMessage();
  if (isRegisterMode) toggleMode();
}

function shakeEl(el) {
  if (!el) return;
  el.classList.add('shake');
  if (navigator.vibrate) navigator.vibrate(80);
  setTimeout(function () { el.classList.remove('shake'); }, 500);
}

function goToHome() {
  selectedRole = null;
  currentUserId = null;
  apiLogout(); // Clear JWT token
  clearForm();
  // Hide bottom nav
  var bottomNav = document.getElementById('bottomNav');
  if (bottomNav) bottomNav.style.display = 'none';
  var dashContent = document.querySelector('.dashboard-content');
  if (dashContent) dashContent.classList.remove('dashboard-content-with-nav');
  // Hide SOS button
  if (typeof sosHideButton === 'function') sosHideButton();
  switchScreen('screenDashboard', 'screenRoleSelect');

  setTimeout(function () {
    var cards = document.querySelectorAll('.role-card');
    for (var i = 0; i < cards.length; i++) {
      (function (c, idx) {
        c.classList.remove('visible');
        setTimeout(function () { c.classList.add('visible'); }, 80 + idx * 120);
      })(cards[i], i);
    }
  }, 350);
}

// ============ WORKER DASHBOARD (PROFIT SYSTEM) ============

// Render finance history from backend
function renderFinanceHistory() {
  var container = document.getElementById('financeHistoryList');
  if (!container) return;

  // Fetch from backend
  apiGetDailyRecords().then(function(result) {
    container.innerHTML = '';

    var data = [];
    if (result.success && result.records) {
      data = result.records;
    }

    if (data.length === 0) {
      container.innerHTML = '<div style="text-align:center; color:var(--text-muted); font-size:13px; padding:10px;" data-i18n="noRecords">' + t('noRecords') + '</div>';
      return;
    }

    // Records come from backend already sorted newest first
    for (var i = 0; i < data.length; i++) {
      var rec = data[i];
      var profitVal = Number(rec.profit) || 0;
      var profitColor = profitVal >= 0 ? '#22c55e' : '#ef4444';
      var profitSign = profitVal >= 0 ? '+' : '-';

      var item = document.createElement('div');
      item.style.cssText = 'display:flex; justify-content:space-between; align-items:center; padding:10px 12px; border-radius:8px; background:rgba(255,255,255,0.03); border:1px solid var(--border-color);';
      item.innerHTML =
        '<div style="display:flex; flex-direction:column; gap:2px;">' +
        '<span style="font-size:13px; font-weight:600; color:var(--text-primary);">' + (rec.date || '') + '</span>' +
        '<span style="font-size:11px; color:var(--text-muted);">' + (rec.time || '') + '</span>' +
        '</div>' +
        '<div style="display:flex; gap:14px; align-items:center;">' +
        '<div style="text-align:center;">' +
        '<div style="font-size:10px; color:var(--text-muted);">' + t('achieved') + '</div>' +
        '<div style="font-size:13px; font-weight:600; color:#22c55e;">₹' + (rec.earned || 0) + '</div>' +
        '</div>' +
        '<div style="text-align:center;">' +
        '<div style="font-size:10px; color:var(--text-muted);">' + t('expenses_label') + '</div>' +
        '<div style="font-size:13px; font-weight:600; color:#ef4444;">₹' + (rec.expenses || 0) + '</div>' +
        '</div>' +
        '<div style="text-align:center;">' +
        '<div style="font-size:10px; color:var(--text-muted);">' + t('profitLabel') + '</div>' +
        '<div style="font-size:13px; font-weight:700; color:' + profitColor + ';">' + profitSign + '₹' + Math.abs(profitVal) + '</div>' +
        '</div>' +
        '</div>';
      container.appendChild(item);
    }
  }).catch(function() {
    // Fallback: show no records message
    container.innerHTML = '<div style="text-align:center; color:var(--text-muted); font-size:13px; padding:10px;">' + t('noRecords') + '</div>';
  });
}

document.addEventListener('DOMContentLoaded', function () {
  const inputTarget = document.getElementById('inputTarget');
  const inputAchieved = document.getElementById('inputAchieved');
  const inputExpenses = document.getElementById('inputExpenses');
  const lblAchieved = document.getElementById('lblAchieved');
  const lblRemaining = document.getElementById('lblRemaining');
  const progressFill = document.getElementById('progressFill');
  const resultAmount = document.getElementById('resultAmount');
  const saveDailyRecordBtn = document.getElementById('saveDailyRecordBtn');

  function updateWorkerDashboard() {
    if (!inputTarget || !inputAchieved || !inputExpenses) return;

    let target = Number(inputTarget.value) || 0;
    let achieved = Number(inputAchieved.value) || 0;
    let expenses = Number(inputExpenses.value) || 0;

    // Update labels
    if (lblAchieved) lblAchieved.textContent = '₹' + achieved;

    let remaining = target - achieved;
    if (remaining < 0) remaining = 0;
    if (lblRemaining) lblRemaining.textContent = '₹' + remaining;

    // Update progress bar
    let percent = target > 0 ? (achieved / target) * 100 : 0;
    if (percent > 100) percent = 100;
    if (progressFill) progressFill.style.width = percent + '%';

    // Calculate Profit/Loss
    let profit = achieved - expenses;
    if (resultAmount) {
      resultAmount.textContent = '₹ ' + Math.abs(profit);
      resultAmount.className = 'result-amount ' + (profit >= 0 ? 'profit' : 'loss');
      if (profit < 0) {
        resultAmount.textContent = '- ₹ ' + Math.abs(profit);
      }
    }
  }

  if (inputTarget) inputTarget.addEventListener('input', updateWorkerDashboard);
  if (inputAchieved) inputAchieved.addEventListener('input', updateWorkerDashboard);
  if (inputExpenses) inputExpenses.addEventListener('input', updateWorkerDashboard);

  // ---- SAVE TODAY'S RECORD (via API) ----
  if (saveDailyRecordBtn) {
    saveDailyRecordBtn.addEventListener('click', function () {
      var target = Number(inputTarget.value) || 0;
      var earned = Number(inputAchieved.value) || 0;
      var expenses = Number(inputExpenses.value) || 0;
      var profit = earned - expenses;

      var record = {
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString(),
        target: target,
        earned: earned,
        expenses: expenses,
        profit: profit
      };

      // Save to backend
      apiSaveDailyRecord(record).then(function(result) {
        if (result.success) {
          // Re-render history
          renderFinanceHistory();

          // Visual feedback — brief button color change
          saveDailyRecordBtn.style.background = '#22c55e';
          saveDailyRecordBtn.querySelector('.btn-text').textContent = '✓ ' + t('saveRecord');
          setTimeout(function () {
            saveDailyRecordBtn.style.background = '';
            saveDailyRecordBtn.querySelector('.btn-text').textContent = t('saveRecord');
          }, 1500);

          // Reset inputs for next entry
          inputTarget.value = '';
          inputAchieved.value = '';
          inputExpenses.value = '';
          updateWorkerDashboard();
        } else {
          alert(result.message || 'Error saving record');
        }
      });
    });
  }

  // Initial update
  updateWorkerDashboard();
});


// ============ INVOICE MANAGEMENT (Connected to Backend) ============
var currentInvoiceMode = 'photo'; // 'photo' or 'manual'

function toBase64(file) {
  return new Promise(function (resolve, reject) {
    var reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = function () { resolve(reader.result); };
    reader.onerror = function (error) { reject(error); };
  });
}

function renderInvoices(searchQuery) {
  var invoicesContainer = document.getElementById('invoicesContainer');
  var noInvoicesMsg = document.getElementById('noInvoicesMsg');
  if (!invoicesContainer || !noInvoicesMsg) return;

  searchQuery = searchQuery || '';

  // Fetch from backend
  apiGetInvoices(searchQuery).then(function(result) {
    invoicesContainer.innerHTML = '';

    var invoices = [];
    if (result.success && result.invoices) {
      invoices = result.invoices;
    }

    if (invoices.length === 0) {
      noInvoicesMsg.style.display = 'flex';
    } else {
      noInvoicesMsg.style.display = 'none';

      invoices.forEach(function (inv) {
        var card = document.createElement('div');
        card.className = 'glass-panel';
        card.style.padding = '16px';
        card.style.display = 'flex';
        card.style.gap = '16px';
        card.style.alignItems = 'center';
        card.style.background = 'var(--bg-card)';
        card.style.border = '1px solid var(--border-color)';
        card.style.borderRadius = '12px';

        var imgHtml = '';
        if (inv.image) {
          imgHtml = '<img src="' + inv.image + '" style="width:60px; height:60px; object-fit:cover; border-radius:8px; flex-shrink:0; border:1px solid var(--border-color);">';
        } else {
          imgHtml = '<div style="width:60px; height:60px; border-radius:8px; background:rgba(255,255,255,0.05); display:flex; align-items:center; justify-content:center; flex-shrink:0; border:1px solid var(--border-color);">' +
                    '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color:var(--text-muted);">' +
                    '<rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>' +
                    '<circle cx="8.5" cy="8.5" r="1.5"></circle>' +
                    '<polyline points="21 15 16 10 5 21"></polyline>' +
                    '</svg></div>';
        }

        var invId = inv.invoiceNumber || inv._id || '';
        var dateStr = '';
        try {
          dateStr = new Date(inv.date || inv.createdAt).toLocaleDateString('hi-IN', {
            year: 'numeric', month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit'
          });
        } catch(e) {
          dateStr = '';
        }

        card.innerHTML =
          imgHtml +
          '<div style="flex:1;">' +
          '<div style="display:flex; justify-content:space-between; margin-bottom:4px;">' +
          '<span style="font-weight:700; color:var(--text-primary); font-size:15px;">' + invId + '</span>' +
          '<span style="font-weight:700; color:var(--accent-blue);">₹ ' + (inv.amount || 0) + '</span>' +
          '</div>' +
          (inv.supplier ? '<div style="font-size:13px; color:var(--text-secondary); margin-bottom:2px;">Supplier: ' + inv.supplier + '</div>' : '') +
          (inv.material ? '<div style="font-size:13px; color:var(--text-secondary); margin-bottom:2px;">Material: ' + inv.material + '</div>' : '') +
          '<div style="font-size:11px; color:var(--text-muted); margin-top:6px;">' + dateStr + '</div>' +
          '</div>';
        invoicesContainer.appendChild(card);
      });
    }
  }).catch(function() {
    noInvoicesMsg.style.display = 'flex';
  });
}

function showInvoiceError(msg) {
  var invMsg = document.getElementById('invFormMessage');
  if (invMsg) {
    invMsg.textContent = msg;
    invMsg.className = 'form-message error';
    invMsg.style.display = 'block';
  }
}

function hideInvoiceError() {
  var invMsg = document.getElementById('invFormMessage');
  if (invMsg) invMsg.style.display = 'none';
}

document.addEventListener('DOMContentLoaded', function () {
  var createBtn = document.getElementById('createInvoiceBtn');
  var cancelBtn = document.getElementById('cancelInvoiceBtn');
  var saveBtn = document.getElementById('saveInvoiceBtn');

  var listArea = document.getElementById('invoiceListArea');
  var formArea = document.getElementById('invoiceFormArea');

  var tabPhoto = document.getElementById('tabPhotoOnly');
  var tabManual = document.getElementById('tabManualForm');
  var modePhoto = document.getElementById('modePhotoOnly');
  var modeManual = document.getElementById('modeManualForm');

  var searchInput = document.getElementById('searchInvoiceInput');
  if (searchInput) {
    searchInput.addEventListener('input', function (e) {
      renderInvoices(e.target.value);
    });
  }

  if (createBtn) {
    createBtn.addEventListener('click', function () {
      listArea.style.display = 'none';
      formArea.style.display = 'block';
      createBtn.style.display = 'none';
      hideInvoiceError();

      // clear inputs
      if (document.getElementById('invImagePhotoMode')) {
        document.getElementById('invImagePhotoMode').value = '';
        document.getElementById('invImagePreviewPhotoMode').style.display = 'none';
        document.getElementById('invImagePreviewPhotoMode').src = '';
      }
      if (document.getElementById('invSupplier')) document.getElementById('invSupplier').value = '';
      if (document.getElementById('invMaterial')) document.getElementById('invMaterial').value = '';
      if (document.getElementById('invAmount')) document.getElementById('invAmount').value = '';
      if (document.getElementById('invGst')) document.getElementById('invGst').value = '';
      if (document.getElementById('invImageManualMode')) {
        document.getElementById('invImageManualMode').value = '';
        document.getElementById('invImagePreviewManualMode').style.display = 'none';
        document.getElementById('invImagePreviewManualMode').src = '';
      }
    });
  }

  if (cancelBtn) {
    cancelBtn.addEventListener('click', function () {
      formArea.style.display = 'none';
      listArea.style.display = 'block';
      createBtn.style.display = 'block';
    });
  }

  if (tabPhoto && tabManual) {
    tabPhoto.addEventListener('click', function () {
      currentInvoiceMode = 'photo';
      modePhoto.style.display = 'block';
      modeManual.style.display = 'none';
      tabPhoto.style.background = 'var(--bg-input-focus)';
      tabPhoto.style.color = 'var(--accent-blue)';
      tabManual.style.background = 'transparent';
      tabManual.style.color = 'var(--text-muted)';
      hideInvoiceError();
    });

    tabManual.addEventListener('click', function () {
      currentInvoiceMode = 'manual';
      modePhoto.style.display = 'none';
      modeManual.style.display = 'block';
      tabManual.style.background = 'var(--bg-input-focus)';
      tabManual.style.color = 'var(--accent-blue)';
      tabPhoto.style.background = 'transparent';
      tabPhoto.style.color = 'var(--text-muted)';
      hideInvoiceError();
    });
  }

  // File input previews
  var invImagePhotoMode = document.getElementById('invImagePhotoMode');
  var invImagePreviewPhotoMode = document.getElementById('invImagePreviewPhotoMode');
  if (invImagePhotoMode) {
    invImagePhotoMode.addEventListener('change', function (e) {
      if (e.target.files && e.target.files[0]) {
        var reader = new FileReader();
        reader.onload = function (evt) {
          invImagePreviewPhotoMode.src = evt.target.result;
          invImagePreviewPhotoMode.style.display = 'block';
        };
        reader.readAsDataURL(e.target.files[0]);
      }
    });
  }

  var invImageManualMode = document.getElementById('invImageManualMode');
  var invImagePreviewManualMode = document.getElementById('invImagePreviewManualMode');
  if (invImageManualMode) {
    invImageManualMode.addEventListener('change', function (e) {
      if (e.target.files && e.target.files[0]) {
        var reader = new FileReader();
        reader.onload = function (evt) {
          invImagePreviewManualMode.src = evt.target.result;
          invImagePreviewManualMode.style.display = 'block';
        };
        reader.readAsDataURL(e.target.files[0]);
      }
    });
  }

  // Save invoice (via API)
  if (saveBtn) {
    saveBtn.addEventListener('click', async function () {
      hideInvoiceError();
      saveBtn.disabled = true;
      saveBtn.style.opacity = '0.7';

      var newInvoice = {
        mode: currentInvoiceMode,
      };

      if (currentInvoiceMode === 'photo') {
        var fileInput = document.getElementById('invImagePhotoMode');
        if (!fileInput.files || fileInput.files.length === 0) {
          showInvoiceError('कृपया फोटो अपलोड करें / Please upload a photo');
          saveBtn.disabled = false;
          saveBtn.style.opacity = '1';
          return;
        }

        try {
          newInvoice.image = await toBase64(fileInput.files[0]);
        } catch (e) {
          showInvoiceError('Error processing image');
          saveBtn.disabled = false;
          saveBtn.style.opacity = '1';
          return;
        }
      } else {
        var supplier = document.getElementById('invSupplier').value.trim();
        var material = document.getElementById('invMaterial').value.trim();
        var amount = document.getElementById('invAmount').value.trim();
        var gstNumber = document.getElementById('invGst').value.trim();
        var fileInputManual = document.getElementById('invImageManualMode');

        if (!supplier || !amount) {
          showInvoiceError('कृपया सप्लायर का नाम और रकम भरें / Supplier and Amount are required.');
          saveBtn.disabled = false;
          saveBtn.style.opacity = '1';
          return;
        }

        newInvoice.supplier = supplier;
        newInvoice.material = material;
        newInvoice.amount = Number(amount);
        newInvoice.gstNumber = gstNumber;

        if (fileInputManual.files && fileInputManual.files.length > 0) {
          try {
            newInvoice.image = await toBase64(fileInputManual.files[0]);
          } catch (e) {
            showInvoiceError('Error processing image');
            saveBtn.disabled = false;
            saveBtn.style.opacity = '1';
            return;
          }
        }
      }

      // Save to backend
      var result = await apiCreateInvoice(newInvoice);
      if (result.success) {
        // Reset and go back to list
        formArea.style.display = 'none';
        listArea.style.display = 'block';
        createBtn.style.display = 'block';
        renderInvoices();
      } else {
        showInvoiceError(result.message || 'Error saving invoice');
      }

      saveBtn.disabled = false;
      saveBtn.style.opacity = '1';
    });
  }
});


// ============ WORKER FIXED PRICE SYSTEM (Connected to Backend) ============

// Service icons mapping
var SERVICE_ICONS = {
  skillLabor: '👷',
  skillMason: '🧱',
  skillElectrician: '⚡',
  skillPlumber: '🔧',
  skillCarpenter: '🔨'
};

// Unit key to i18n key mapping
var UNIT_KEYS = {
  per_visit: 'perVisit',
  per_day: 'perDay',
  per_hour: 'perHour',
  per_project: 'perProject'
};

// ---- Data Access (via API) ----
var _cachedWorkerPrices = []; // Local cache for current session

function getWorkerPrices(userId) {
  // Return cached prices for current user
  return _cachedWorkerPrices;
}

function loadWorkerPricesFromBackend() {
  return apiGetWorkerPrices().then(function(result) {
    if (result.success && result.prices) {
      _cachedWorkerPrices = result.prices;
    }
    return _cachedWorkerPrices;
  }).catch(function() {
    return _cachedWorkerPrices;
  });
}

// Get all prices across all workers (for customer-side lookup) - from worker list
function findPriceForSkill(skillKey) {
  for (var i = 0; i < _cachedWorkerPrices.length; i++) {
    if (_cachedWorkerPrices[i].serviceId === skillKey) {
      return _cachedWorkerPrices[i];
    }
  }
  return null;
}

// ---- Render Price Cards ----
function renderWorkerPrices() {
  var container = document.getElementById('priceCardsList');
  if (!container || !currentUserId) return;

  // Load from backend then render
  loadWorkerPricesFromBackend().then(function(prices) {
    container.innerHTML = '';

    if (prices.length === 0) {
      container.innerHTML =
        '<div class="no-prices-msg">' +
        '<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>' +
        '<div>' + t('noPricesSet') + '</div>' +
        '</div>';
      return;
    }

    for (var i = 0; i < prices.length; i++) {
      var p = prices[i];
      var icon = SERVICE_ICONS[p.serviceId] || '💼';
      var serviceName = t(p.serviceId);
      var unitLabel = UNIT_KEYS[p.unit] ? t(UNIT_KEYS[p.unit]) : p.unit;
      var typeClass = p.priceType === 'fixed' ? 'badge-fixed' : 'badge-negotiable';
      var typeLabel = p.priceType === 'fixed' ? t('priceTypeFixed') : t('priceTypeNegotiable');
      var pricePrefix = p.priceType === 'negotiable' ? t('startsFrom') + ' ' : '';

      var card = document.createElement('div');
      card.className = 'price-card-item';
      card.innerHTML =
        '<div class="price-card-icon">' + icon + '</div>' +
        '<div class="price-card-info">' +
        '<div class="price-card-service">' + serviceName + '</div>' +
        '<div class="price-card-amount">' + pricePrefix + '₹' + Number(p.price).toLocaleString('en-IN') + '</div>' +
        '<div class="price-card-meta">' +
        '<span class="price-type-badge ' + typeClass + '">' + typeLabel + '</span>' +
        '<span class="price-card-unit">• ' + unitLabel + '</span>' +
        '</div>' +
        '</div>' +
        '<div class="price-card-actions">' +
        '<button class="price-action-btn edit-btn" type="button" data-index="' + i + '" aria-label="Edit">' +
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>' +
        '</button>' +
        '<button class="price-action-btn delete-btn" type="button" data-index="' + i + '" aria-label="Delete">' +
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>' +
        '</button>' +
        '</div>';
      container.appendChild(card);
    }

    // Attach edit/delete event handlers
    var editBtns = container.querySelectorAll('.edit-btn');
    for (var e = 0; e < editBtns.length; e++) {
      editBtns[e].addEventListener('click', function () {
        showPriceForm(parseInt(this.getAttribute('data-index')));
      });
    }

    var deleteBtns = container.querySelectorAll('.delete-btn');
    for (var d = 0; d < deleteBtns.length; d++) {
      deleteBtns[d].addEventListener('click', function () {
        deleteWorkerPrice(parseInt(this.getAttribute('data-index')));
      });
    }
  });
}

// ---- Show/Hide Price Form ----
function showPriceForm(editIndex) {
  var panel = document.getElementById('priceFormPanel');
  var addBtn = document.getElementById('addPriceBtn');
  var titleEl = document.getElementById('priceFormTitle');
  var savePriceBtn = document.getElementById('savePriceBtn');
  var editIndexInput = document.getElementById('priceEditIndex');
  var msgEl = document.getElementById('priceFormMessage');

  if (!panel) return;

  // Clear previous messages
  if (msgEl) { msgEl.style.display = 'none'; msgEl.className = 'price-form-message'; }

  panel.style.display = 'block';
  if (addBtn) addBtn.style.display = 'none';

  if (typeof editIndex === 'number' && editIndex >= 0) {
    // Edit mode
    var prices = _cachedWorkerPrices;
    if (prices[editIndex]) {
      var p = prices[editIndex];
      document.getElementById('priceServiceSelect').value = p.serviceId;
      document.getElementById('priceAmountInput').value = p.price;
      document.getElementById('priceUnitSelect').value = p.unit || 'per_visit';

      // Set price type toggle
      var fixedBtnE = document.getElementById('priceTypeFixed');
      var negBtnE = document.getElementById('priceTypeNegotiable');
      if (p.priceType === 'negotiable') {
        fixedBtnE.classList.remove('active');
        negBtnE.classList.add('active');
      } else {
        fixedBtnE.classList.add('active');
        negBtnE.classList.remove('active');
      }

      titleEl.setAttribute('data-i18n', 'editPrice');
      titleEl.textContent = t('editPrice');
      savePriceBtn.setAttribute('data-i18n', 'updatePrice');
      savePriceBtn.textContent = t('updatePrice');
      editIndexInput.value = editIndex;
    }
  } else {
    // Add mode — reset form
    document.getElementById('priceServiceSelect').value = 'skillLabor';
    document.getElementById('priceAmountInput').value = '';
    document.getElementById('priceUnitSelect').value = 'per_visit';

    var fixedBtn2 = document.getElementById('priceTypeFixed');
    var negBtn2 = document.getElementById('priceTypeNegotiable');
    fixedBtn2.classList.add('active');
    negBtn2.classList.remove('active');

    titleEl.setAttribute('data-i18n', 'setFixedPrice');
    titleEl.textContent = t('setFixedPrice');
    savePriceBtn.setAttribute('data-i18n', 'savePrice');
    savePriceBtn.textContent = t('savePrice');
    editIndexInput.value = -1;
  }

  // Scroll form into view
  setTimeout(function () {
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 100);
}

function hidePriceForm() {
  var panel = document.getElementById('priceFormPanel');
  var addBtn = document.getElementById('addPriceBtn');
  if (panel) panel.style.display = 'none';
  if (addBtn) addBtn.style.display = '';
}

// ---- Save Price (via API) ----
function saveWorkerPrice() {
  var serviceId = document.getElementById('priceServiceSelect').value;
  var priceVal = document.getElementById('priceAmountInput').value;
  var unit = document.getElementById('priceUnitSelect').value;
  var editIndex = parseInt(document.getElementById('priceEditIndex').value);

  var fixedBtnS = document.getElementById('priceTypeFixed');
  var priceType = fixedBtnS.classList.contains('active') ? 'fixed' : 'negotiable';

  // Validation
  if (!priceVal || priceVal.trim() === '') {
    showPriceFormMessage(t('priceRequired'), 'error');
    return;
  }

  var numPrice = Number(priceVal);
  if (isNaN(numPrice) || numPrice <= 0) {
    showPriceFormMessage(t('priceInvalid'), 'error');
    return;
  }

  var prices = _cachedWorkerPrices.slice(); // copy

  var priceEntry = {
    serviceId: serviceId,
    serviceName: t(serviceId),
    price: numPrice,
    priceType: priceType,
    unit: unit,
    updatedAt: new Date().toISOString()
  };

  if (editIndex >= 0 && editIndex < prices.length) {
    // Update existing
    prices[editIndex] = priceEntry;
    showPriceFormMessage(t('priceUpdated'), 'success');
  } else {
    // Check for duplicate service
    var duplicate = false;
    for (var i = 0; i < prices.length; i++) {
      if (prices[i].serviceId === serviceId) {
        prices[i] = priceEntry;
        duplicate = true;
        break;
      }
    }
    if (!duplicate) {
      prices.push(priceEntry);
    }
    showPriceFormMessage(t('priceSaved'), 'success');
  }

  // Save to backend
  apiSaveWorkerPrices(prices).then(function(result) {
    if (result.success) {
      _cachedWorkerPrices = result.prices || prices;
    }
    renderWorkerPrices();
  });

  // Auto-hide form after short delay
  setTimeout(function () {
    hidePriceForm();
  }, 1200);
}

// ---- Delete Price ----
function deleteWorkerPrice(index) {
  if (!confirm(t('confirmDeletePrice'))) return;

  var prices = _cachedWorkerPrices.slice();
  if (index >= 0 && index < prices.length) {
    prices.splice(index, 1);
    // Save to backend
    apiSaveWorkerPrices(prices).then(function(result) {
      if (result.success) {
        _cachedWorkerPrices = result.prices || prices;
      }
      renderWorkerPrices();
    });
  }
}

// ---- Price Form Message ----
function showPriceFormMessage(text, type) {
  var el = document.getElementById('priceFormMessage');
  if (!el) return;
  el.textContent = text;
  el.className = 'price-form-message ' + (type || '');
  el.style.display = 'block';
}

// ---- Initialize Pricing UI ----
document.addEventListener('DOMContentLoaded', function () {
  // Add price button
  var addPriceBtn = document.getElementById('addPriceBtn');
  if (addPriceBtn) {
    addPriceBtn.addEventListener('click', function () {
      showPriceForm(-1);
    });
  }

  // Cancel price button
  var cancelPriceBtn = document.getElementById('cancelPriceBtn');
  if (cancelPriceBtn) {
    cancelPriceBtn.addEventListener('click', hidePriceForm);
  }

  // Save price button
  var savePriceBtn = document.getElementById('savePriceBtn');
  if (savePriceBtn) {
    savePriceBtn.addEventListener('click', saveWorkerPrice);
  }

  // Price type toggle buttons
  var priceFixedBtn = document.getElementById('priceTypeFixed');
  var priceNegBtn = document.getElementById('priceTypeNegotiable');
  if (priceFixedBtn && priceNegBtn) {
    priceFixedBtn.addEventListener('click', function () {
      priceFixedBtn.classList.add('active');
      priceNegBtn.classList.remove('active');
    });
    priceNegBtn.addEventListener('click', function () {
      priceNegBtn.classList.add('active');
      priceFixedBtn.classList.remove('active');
    });
  }

  // Pricing nav tab
  var navPricingBtn = document.getElementById('navPricing');
  if (navPricingBtn) {
    navPricingBtn.addEventListener('click', function () {
      if (typeof window.switchDashboardTab === 'function') {
        window.switchDashboardTab('pricing');
      }
    });
  }

  // Refresh hiring requests button
  var refreshHiringBtn = document.getElementById('refreshHiringBtn');
  if (refreshHiringBtn) {
    refreshHiringBtn.addEventListener('click', function() {
      if (typeof loadWorkerHiringRequests === 'function') {
        loadWorkerHiringRequests();
      }
    });
  }
});

// ============ WORKER HIRING REQUESTS (from backend) ============

function loadWorkerHiringRequests() {
  var container = document.getElementById('workerHiringRequestsList');
  if (!container) return;

  container.innerHTML = '<div style="text-align:center; padding:20px; color:var(--text-muted);"><div class="btn-loader visible" style="border-color:var(--accent-amber); border-top-color:transparent; width:24px; height:24px; position:static; margin:0 auto;"></div></div>';

  apiGetWorkerHiringRequests().then(function(result) {
    container.innerHTML = '';

    if (!result.success || !result.requests || result.requests.length === 0) {
      container.innerHTML = '<div style="text-align:center; color:var(--text-muted); font-size:13px; padding:20px;">' + t('noHiringRequests') + '</div>';
      return;
    }

    var requests = result.requests;
    for (var i = 0; i < requests.length; i++) {
      var req = requests[i];
      var contractorName = req.contractorId ? req.contractorId.name : 'Unknown';
      var companyName = req.contractorProfile ? req.contractorProfile.companyName : '';
      var statusClass = 'price-type-badge ';
      var statusText = req.status;

      if (req.status === 'pending') { statusClass += 'badge-negotiable'; statusText = '⏳ Pending'; }
      else if (req.status === 'accepted') { statusClass += 'badge-fixed'; statusText = '✅ Accepted'; }
      else if (req.status === 'rejected') { statusClass += ''; statusText = '❌ Rejected'; }
      else if (req.status === 'completed') { statusClass += 'badge-fixed'; statusText = '✓ Completed'; }
      else if (req.status === 'cancelled') { statusClass += ''; statusText = '🚫 Cancelled'; }

      var dateStr = '';
      try {
        dateStr = new Date(req.createdAt).toLocaleDateString('hi-IN', { day: 'numeric', month: 'short', year: 'numeric' });
      } catch(e) { dateStr = ''; }

      var buttonsHtml = '';
      if (req.status === 'pending') {
        buttonsHtml = '<div style="display:flex; gap:8px; margin-top:10px;">' +
          '<button class="pricing-add-btn hiring-accept-btn" data-id="' + req._id + '" style="background:#22c55e; color:#fff; border:none; padding:8px 16px; border-radius:8px; font-weight:600; cursor:pointer;">' + t('accept') + '</button>' +
          '<button class="pricing-add-btn hiring-reject-btn" data-id="' + req._id + '" style="background:#ef4444; color:#fff; border:none; padding:8px 16px; border-radius:8px; font-weight:600; cursor:pointer;">' + t('reject') + '</button>' +
          '</div>';
      }

      var card = document.createElement('div');
      card.className = 'price-card-item';
      card.style.cssText = 'flex-direction:column; align-items:flex-start; padding:16px;';
      card.innerHTML =
        '<div style="display:flex; justify-content:space-between; width:100%; align-items:center; margin-bottom:8px;">' +
        '<div style="font-weight:700; font-size:15px; color:var(--text-primary);">' + contractorName + '</div>' +
        '<span class="' + statusClass + '">' + statusText + '</span>' +
        '</div>' +
        (companyName ? '<div style="font-size:12px; color:var(--accent-blue); margin-bottom:4px;">🏢 ' + companyName + '</div>' : '') +
        '<div style="font-size:13px; color:var(--text-secondary); margin-bottom:4px;">🔧 ' + (req.workerType || req.jobTitle || 'Work') + '</div>' +
        '<div style="font-size:13px; color:var(--text-secondary); margin-bottom:4px;">📍 ' + (req.location || 'N/A') + '</div>' +
        '<div style="font-size:13px; color:var(--text-secondary); margin-bottom:4px;">💰 ₹' + (req.fixedPrice || req.dailyRate || 0) + (req.paymentType === 'daily' ? '/day' : '') + '</div>' +
        '<div style="font-size:11px; color:var(--text-muted);">📅 ' + dateStr + '</div>' +
        buttonsHtml;
      container.appendChild(card);
    }

    // Attach accept/reject handlers
    var acceptBtns = container.querySelectorAll('.hiring-accept-btn');
    for (var a = 0; a < acceptBtns.length; a++) {
      acceptBtns[a].addEventListener('click', function() {
        var id = this.getAttribute('data-id');
        apiAcceptHiring(id).then(function(result) {
          if (result.success) {
            loadWorkerHiringRequests();
          } else {
            alert(result.message || 'Error accepting request');
          }
        });
      });
    }

    var rejectBtns = container.querySelectorAll('.hiring-reject-btn');
    for (var r = 0; r < rejectBtns.length; r++) {
      rejectBtns[r].addEventListener('click', function() {
        var id = this.getAttribute('data-id');
        if (confirm('Are you sure you want to reject this hiring request?')) {
          apiRejectHiring(id).then(function(result) {
            if (result.success) {
              loadWorkerHiringRequests();
            } else {
              alert(result.message || 'Error rejecting request');
            }
          });
        }
      });
    }
  }).catch(function() {
    container.innerHTML = '<div style="text-align:center; color:var(--text-muted); font-size:13px; padding:20px;">' + t('noHiringRequests') + '</div>';
  });
}

// Make function globally available
window.loadWorkerHiringRequests = loadWorkerHiringRequests;
