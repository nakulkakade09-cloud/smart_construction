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

  // ---- Language dropdown ----
  var langBtn = document.getElementById('langBtn');
  var langDropdown = document.getElementById('langDropdown');

  langBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    langDropdown.classList.toggle('open');
  });

  // Close dropdown on outside click
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.lang-selector')) {
      langDropdown.classList.remove('open');
    }
  });

  // Language option clicks
  var langOptions = document.querySelectorAll('.lang-option');
  for (var i = 0; i < langOptions.length; i++) {
    langOptions[i].addEventListener('click', function () {
      var lang = this.getAttribute('data-lang');
      setLanguage(lang);
    });
  }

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
        if (navigator.vibrate) navigator.vibrate([30, 80, 30]);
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
