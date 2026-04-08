/**
 * app.js - Smart Construction OS Application Logic
 * Working ID + Password auth with localStorage
 */

// ============ STATE ============
var selectedRole = null;
var currentScreen = 'screenRoleSelect';
var isRegisterMode = false;

// ============ USERS DATABASE (localStorage) ============
function getUsers() {
  try {
    return JSON.parse(localStorage.getItem('smartConstructionUsers') || '{}');
  } catch (e) {
    return {};
  }
}

function saveUsers(users) {
  localStorage.setItem('smartConstructionUsers', JSON.stringify(users));
}

function registerUser(userId, password, name, role) {
  var users = getUsers();
  if (users[userId]) {
    return { success: false, error: 'errorUserExists' };
  }
  users[userId] = {
    password: password,
    name: name,
    role: role,
    createdAt: new Date().toISOString()
  };
  saveUsers(users);
  return { success: true };
}

function loginUser(userId, password) {
  var users = getUsers();
  if (!users[userId]) {
    return { success: false, error: 'errorInvalidLogin' };
  }
  if (users[userId].password !== password) {
    return { success: false, error: 'errorInvalidLogin' };
  }
  return { success: true, user: users[userId] };
}

// ============ INITIALIZATION ============
document.addEventListener('DOMContentLoaded', function () {
  // Initialize language from localStorage
  setLanguage(currentLang);

  // Create background particles
  createParticles();

  // ---- Language dropdown: close on outside click ----
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.lang-selector')) {
      document.getElementById('langDropdown').classList.remove('open');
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

    // Register
    actionBtn.classList.add('loading');
    btnText.style.opacity = '0';
    btnLoader.classList.add('visible');

    setTimeout(function () {
      var result = registerUser(userId, password, name, selectedRole);
      actionBtn.classList.remove('loading');
      btnText.style.opacity = '1';
      btnLoader.classList.remove('visible');

      if (result.success) {
        showMessage(t('successRegistered'), 'success');
        // Switch to login mode
        setTimeout(function () { toggleMode(); }, 1200);
      } else {
        showMessage(t(result.error), 'error');
      }
    }, 800);
  } else {
    // Login
    if (!password) { showMessage(t('errorPasswordRequired'), 'error'); return; }

    actionBtn.classList.add('loading');
    btnText.style.opacity = '0';
    btnLoader.classList.add('visible');

    setTimeout(function () {
      var result = loginUser(userId, password);
      actionBtn.classList.remove('loading');
      btnText.style.opacity = '1';
      btnLoader.classList.remove('visible');

      if (result.success) {
        // Update dashboard
        var dashUser = document.getElementById('dashboardUsername');
        dashUser.textContent = result.user.name || userId;
        updateDashboardRole();

        // Reveal correct dashboard section based on role
        var workerSection = document.getElementById('workerDashboardSection');
        var contractorSection = document.getElementById('contractorDashboardSection');
        var cashFlowSection = document.getElementById('cashFlowSection');
        var bottomNav = document.getElementById('bottomNav');
        var navInvoices = document.getElementById('navInvoices');
        var navHire = document.getElementById('navHire');
        var dashContent = document.querySelector('.dashboard-content');

        // Hide cash flow by default
        if (cashFlowSection) cashFlowSection.style.display = 'none';

        if (workerSection && contractorSection) {
            if (selectedRole === 'worker') {
                workerSection.style.display = 'block';
                contractorSection.style.display = 'none';
                // Show saved history on login
                if (typeof renderFinanceHistory === 'function') {
                    renderFinanceHistory();
                }
                // Hide invoices and hire tabs for workers
                if (navInvoices) navInvoices.style.display = 'none';
                if (navHire) navHire.style.display = 'none';
            } else {
                workerSection.style.display = 'none';
                contractorSection.style.display = 'block';
                if (typeof renderInvoices === 'function') {
                    renderInvoices();
                }
                // Show invoices and hire tabs for contractor/builder
                if (navInvoices) navInvoices.style.display = 'flex';
                if (navHire) navHire.style.display = 'flex';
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
        showMessage(t(result.error), 'error');
        shakeEl(document.querySelector('.login-section'));
      }
    }, 800);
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

// Render finance history from localStorage
function renderFinanceHistory() {
    var container = document.getElementById('financeHistoryList');
    if (!container) return;

    var data = [];
    try {
        data = JSON.parse(localStorage.getItem('workerData')) || [];
    } catch (e) {
        data = [];
    }

    container.innerHTML = '';

    if (data.length === 0) {
        container.innerHTML = '<div style="text-align:center; color:var(--text-muted); font-size:13px; padding:10px;" data-i18n="noRecords">' + t('noRecords') + '</div>';
        return;
    }

    // Show records in reverse order (newest first)
    var reversed = data.slice().reverse();
    for (var i = 0; i < reversed.length; i++) {
        var rec = reversed[i];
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

    // ---- SAVE TODAY'S RECORD ----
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

            // Get existing data, append, and save
            var data = [];
            try {
                data = JSON.parse(localStorage.getItem('workerData')) || [];
            } catch (e) {
                data = [];
            }
            data.push(record);
            localStorage.setItem('workerData', JSON.stringify(data));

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
        });
    }
    
    // Initial update
    updateWorkerDashboard();

    // Render saved history on page load
    renderFinanceHistory();
});

// ============ INVOICE MANAGEMENT ============
var currentInvoiceMode = 'photo'; // 'photo' or 'manual'

function getInvoices() {
    try {
        return JSON.parse(localStorage.getItem('smartConstructionInvoices')) || [];
    } catch (e) {
        return [];
    }
}

function saveInvoices(invoices) {
    localStorage.setItem('smartConstructionInvoices', JSON.stringify(invoices));
}

function toBase64(file) {
    return new Promise(function (resolve, reject) {
        var reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = function () { resolve(reader.result); };
        reader.onerror = function (error) { reject(error); };
    });
}

function renderInvoices(searchQuery = '') {
    var invoicesContainer = document.getElementById('invoicesContainer');
    var noInvoicesMsg = document.getElementById('noInvoicesMsg');
    if (!invoicesContainer || !noInvoicesMsg) return;

    var invoices = getInvoices();
    
    if (searchQuery) {
        invoices = invoices.filter(function(inv) {
            return (inv.id && inv.id.toLowerCase().includes(searchQuery.toLowerCase())) ||
                   (inv.supplier && inv.supplier.toLowerCase().includes(searchQuery.toLowerCase())) ||
                   (inv.material && inv.material.toLowerCase().includes(searchQuery.toLowerCase()));
        });
    }

    invoicesContainer.innerHTML = '';

    if (invoices.length === 0) {
        noInvoicesMsg.style.display = 'flex';
    } else {
        noInvoicesMsg.style.display = 'none';
        
        invoices.slice().reverse().forEach(function(inv) {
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
                imgHtml = `<img src="${inv.image}" style="width:60px; height:60px; object-fit:cover; border-radius:8px; flex-shrink:0; border:1px solid var(--border-color);">`;
            } else {
                imgHtml = `<div style="width:60px; height:60px; border-radius:8px; background:rgba(255,255,255,0.05); display:flex; align-items:center; justify-content:center; flex-shrink:0; border:1px solid var(--border-color);">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color:var(--text-muted);">
                                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                                    <circle cx="8.5" cy="8.5" r="1.5"></circle>
                                    <polyline points="21 15 16 10 5 21"></polyline>
                                </svg>
                           </div>`;
            }

            var dateStr = new Date(inv.date).toLocaleDateString('hi-IN', {
                year: 'numeric', month: 'short', day: 'numeric',
                hour: '2-digit', minute:'2-digit'
            });

            card.innerHTML = `
                ${imgHtml}
                <div style="flex:1;">
                    <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
                        <span style="font-weight:700; color:var(--text-primary); font-size:15px;">${inv.id}</span>
                        <span style="font-weight:700; color:var(--accent-blue);">₹ ${inv.amount || 0}</span>
                    </div>
                    ${inv.supplier ? `<div style="font-size:13px; color:var(--text-secondary); margin-bottom:2px;">Supplier: ${inv.supplier}</div>` : ''}
                    ${inv.material ? `<div style="font-size:13px; color:var(--text-secondary); margin-bottom:2px;">Material: ${inv.material}</div>` : ''}
                    <div style="font-size:11px; color:var(--text-muted); margin-top:6px;">${dateStr}</div>
                </div>
            `;
            invoicesContainer.appendChild(card);
        });
    }
}

function showInvoiceError(msg) {
    var invMsg = document.getElementById('invFormMessage');
    if(invMsg) {
        invMsg.textContent = msg;
        invMsg.className = 'form-message error';
        invMsg.style.display = 'block';
    }
}

function hideInvoiceError() {
    var invMsg = document.getElementById('invFormMessage');
    if(invMsg) invMsg.style.display = 'none';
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
    if(searchInput) {
        searchInput.addEventListener('input', function(e) {
            renderInvoices(e.target.value);
        });
    }
    
    if (createBtn) {
        createBtn.addEventListener('click', function() {
            listArea.style.display = 'none';
            formArea.style.display = 'block';
            createBtn.style.display = 'none';
            hideInvoiceError();
            
            // clear inputs
            if(document.getElementById('invImagePhotoMode')) {
                document.getElementById('invImagePhotoMode').value = '';
                document.getElementById('invImagePreviewPhotoMode').style.display = 'none';
                document.getElementById('invImagePreviewPhotoMode').src = '';
            }
            if(document.getElementById('invSupplier')) document.getElementById('invSupplier').value = '';
            if(document.getElementById('invMaterial')) document.getElementById('invMaterial').value = '';
            if(document.getElementById('invAmount')) document.getElementById('invAmount').value = '';
            if(document.getElementById('invGst')) document.getElementById('invGst').value = '';
            if(document.getElementById('invImageManualMode')) {
                document.getElementById('invImageManualMode').value = '';
                document.getElementById('invImagePreviewManualMode').style.display = 'none';
                document.getElementById('invImagePreviewManualMode').src = '';
            }
        });
    }
    
    if (cancelBtn) {
        cancelBtn.addEventListener('click', function() {
            formArea.style.display = 'none';
            listArea.style.display = 'block';
            createBtn.style.display = 'block';
        });
    }
    
    if (tabPhoto && tabManual) {
        tabPhoto.addEventListener('click', function() {
            currentInvoiceMode = 'photo';
            modePhoto.style.display = 'block';
            modeManual.style.display = 'none';
            tabPhoto.style.background = 'var(--bg-input-focus)';
            tabPhoto.style.color = 'var(--accent-blue)';
            tabManual.style.background = 'transparent';
            tabManual.style.color = 'var(--text-muted)';
            hideInvoiceError();
        });
        
        tabManual.addEventListener('click', function() {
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
        invImagePhotoMode.addEventListener('change', function(e) {
            if (e.target.files && e.target.files[0]) {
                var reader = new FileReader();
                reader.onload = function(evt) {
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
        invImageManualMode.addEventListener('change', function(e) {
            if (e.target.files && e.target.files[0]) {
                var reader = new FileReader();
                reader.onload = function(evt) {
                    invImagePreviewManualMode.src = evt.target.result;
                    invImagePreviewManualMode.style.display = 'block';
                };
                reader.readAsDataURL(e.target.files[0]);
            }
        });
    }
    
    // Save invoice
    if (saveBtn) {
        saveBtn.addEventListener('click', async function() {
            hideInvoiceError();
            saveBtn.disabled = true;
            saveBtn.style.opacity = '0.7';
            
            var newInvoice = {
                id: 'INV' + Date.now(),
                date: new Date().toISOString()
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
                } catch(e) {
                    showInvoiceError('Error processing image');
                    saveBtn.disabled = false;
                    saveBtn.style.opacity = '1';
                    return;
                }
            } else {
                var supplier = document.getElementById('invSupplier').value.trim();
                var material = document.getElementById('invMaterial').value.trim();
                var amount = document.getElementById('invAmount').value.trim();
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
                
                if (fileInputManual.files && fileInputManual.files.length > 0) {
                    try {
                        newInvoice.image = await toBase64(fileInputManual.files[0]);
                    } catch(e) {
                        showInvoiceError('Error processing image');
                        saveBtn.disabled = false;
                        saveBtn.style.opacity = '1';
                        return;
                    }
                }
            }
            
            // Save to DB
            var invoices = getInvoices();
            invoices.push(newInvoice);
            saveInvoices(invoices);
            
            // Reset and go back to list
            formArea.style.display = 'none';
            listArea.style.display = 'block';
            createBtn.style.display = 'block';
            renderInvoices();
            
            saveBtn.disabled = false;
            saveBtn.style.opacity = '1';
        });
    }
});
