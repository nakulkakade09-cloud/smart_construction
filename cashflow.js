/**
 * cashflow.js - Cash Flow & Daily Payment Tracking Module
 * Part of Smart Construction OS
 * Connected to backend API - uses MongoDB for persistence
 * Integrates with existing i18n system
 */

// ============ CASH FLOW STATE ============
var cfSelectedType = 'income';
var cfSelectedCategory = '';
var cfReportPeriod = 'weekly'; // 'weekly' or 'monthly'
var cfChartInstance = null;
var _cachedTransactions = []; // Local cache

// Predefined categories
var CF_CATEGORIES = [
  { key: 'catLabour', icon: '👷' },
  { key: 'catMaterial', icon: '🧱' },
  { key: 'catTransport', icon: '🚛' },
  { key: 'catFood', icon: '🍛' },
  { key: 'catEquipment', icon: '⚙️' },
  { key: 'catRent', icon: '🏠' },
  { key: 'catPayment', icon: '💰' },
  { key: 'catContract', icon: '📋' },
  { key: 'catOther', icon: '📦' }
];

// ============ DATA ACCESS (via API with local cache) ============
function getCashFlowTransactions() {
  return _cachedTransactions;
}

function loadTransactionsFromBackend() {
  return apiGetTransactions().then(function(result) {
    if (result.success && result.transactions) {
      _cachedTransactions = result.transactions;
    }
    return _cachedTransactions;
  }).catch(function() {
    return _cachedTransactions;
  });
}

function getCustomCategories() {
  try {
    return JSON.parse(localStorage.getItem('smartConstructionCustomCats')) || [];
  } catch (e) {
    return [];
  }
}

function saveCustomCategories(cats) {
  localStorage.setItem('smartConstructionCustomCats', JSON.stringify(cats));
}

// ============ HELPERS ============
function cfFormatCurrency(amount) {
  var num = Number(amount) || 0;
  if (num >= 10000000) return '₹ ' + (num / 10000000).toFixed(1) + ' Cr';
  if (num >= 100000) return '₹ ' + (num / 100000).toFixed(1) + ' L';
  if (num >= 1000) return '₹ ' + num.toLocaleString('en-IN');
  return '₹ ' + num;
}

function cfGetToday() {
  return new Date().toISOString().split('T')[0];
}

function cfGetStartOfWeek() {
  var d = new Date();
  var day = d.getDay();
  var diff = d.getDate() - day + (day === 0 ? -6 : 1);
  var start = new Date(d.setDate(diff));
  return start.toISOString().split('T')[0];
}

function cfGetStartOfMonth() {
  var d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().split('T')[0];
}

function cfGetCategoryLabel(catKey) {
  if (typeof t === 'function' && t(catKey) !== catKey) {
    return t(catKey);
  }
  return catKey;
}

function cfGetCategoryIcon(catKey) {
  for (var i = 0; i < CF_CATEGORIES.length; i++) {
    if (CF_CATEGORIES[i].key === catKey) return CF_CATEGORIES[i].icon;
  }
  return '🏷️';
}

// ============ OVERVIEW CALCULATIONS ============
function cfCalculateOverview() {
  var txns = getCashFlowTransactions();
  var today = cfGetToday();
  var monthStart = cfGetStartOfMonth();

  var totalIncome = 0, totalExpense = 0;
  var todayIncome = 0, todayExpense = 0;
  var monthIncome = 0, monthExpense = 0;

  for (var i = 0; i < txns.length; i++) {
    var txn = txns[i];
    var amt = Number(txn.amount) || 0;

    if (txn.type === 'income') {
      totalIncome += amt;
      if (txn.date === today) todayIncome += amt;
      if (txn.date >= monthStart) monthIncome += amt;
    } else {
      totalExpense += amt;
      if (txn.date === today) todayExpense += amt;
      if (txn.date >= monthStart) monthExpense += amt;
    }
  }

  return {
    totalBalance: totalIncome - totalExpense,
    todayIncome: todayIncome,
    todayExpense: todayExpense,
    monthIncome: monthIncome,
    monthExpense: monthExpense,
    totalIncome: totalIncome,
    totalExpense: totalExpense
  };
}

// ============ UPDATE UI ============
function cfUpdateOverview() {
  var data = cfCalculateOverview();

  var balEl = document.getElementById('cfTotalBalance');
  if (balEl) {
    balEl.textContent = cfFormatCurrency(Math.abs(data.totalBalance));
    if (data.totalBalance < 0) balEl.textContent = '- ' + cfFormatCurrency(Math.abs(data.totalBalance));
  }

  // Trend
  var trendEl = document.getElementById('cfBalanceTrend');
  var trendIcon = document.getElementById('cfTrendIcon');
  var trendText = document.getElementById('cfTrendText');
  if (trendEl) {
    if (data.totalBalance >= 0) {
      trendEl.className = 'cf-balance-trend';
      if (trendIcon) trendIcon.textContent = '↗';
      if (trendText) trendText.textContent = t('income') + ' > ' + t('expense');
    } else {
      trendEl.className = 'cf-balance-trend negative';
      if (trendIcon) trendIcon.textContent = '↘';
      if (trendText) trendText.textContent = t('expense') + ' > ' + t('income');
    }
  }

  // Today
  var todayIncEl = document.getElementById('cfTodayIncome');
  var todayExpEl = document.getElementById('cfTodayExpense');
  if (todayIncEl) todayIncEl.textContent = cfFormatCurrency(data.todayIncome);
  if (todayExpEl) todayExpEl.textContent = cfFormatCurrency(data.todayExpense);

  // Monthly
  var monIncEl = document.getElementById('cfMonthlyIncome');
  var monExpEl = document.getElementById('cfMonthlyExpense');
  if (monIncEl) monIncEl.textContent = cfFormatCurrency(data.monthIncome);
  if (monExpEl) monExpEl.textContent = cfFormatCurrency(data.monthExpense);

  // Mini bars
  var maxMonthly = Math.max(data.monthIncome, data.monthExpense, 1);
  var miniInc = document.getElementById('cfMiniBarIncome');
  var miniExp = document.getElementById('cfMiniBarExpense');
  if (miniInc) miniInc.style.width = ((data.monthIncome / maxMonthly) * 100) + '%';
  if (miniExp) miniExp.style.width = ((data.monthExpense / maxMonthly) * 100) + '%';
}

// ============ CATEGORIES ============
function cfRenderCategories() {
  var container = document.getElementById('cfCategoryList');
  if (!container) return;

  container.innerHTML = '';
  var allCats = CF_CATEGORIES.slice();

  var customCats = getCustomCategories();
  for (var c = 0; c < customCats.length; c++) {
    allCats.push({ key: customCats[c], icon: '🏷️' });
  }

  for (var i = 0; i < allCats.length; i++) {
    var chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'cf-cat-chip' + (cfSelectedCategory === allCats[i].key ? ' active' : '');
    chip.textContent = allCats[i].icon + ' ' + cfGetCategoryLabel(allCats[i].key);
    chip.setAttribute('data-cat', allCats[i].key);
    chip.addEventListener('click', (function(key) {
      return function() {
        cfSelectedCategory = key;
        cfRenderCategories();
      };
    })(allCats[i].key));
    container.appendChild(chip);
  }

  var customBtn = document.createElement('button');
  customBtn.type = 'button';
  customBtn.className = 'cf-cat-chip cf-cat-custom';
  customBtn.textContent = t('catCustom');
  customBtn.addEventListener('click', function() {
    var name = prompt(t('enterCategoryName'));
    if (name && name.trim()) {
      var customs = getCustomCategories();
      if (customs.indexOf(name.trim()) === -1) {
        customs.push(name.trim());
        saveCustomCategories(customs);
      }
      cfSelectedCategory = name.trim();
      cfRenderCategories();
      cfPopulateFilterCategories();
    }
  });
  container.appendChild(customBtn);
}

// ============ FILTER CATEGORIES DROPDOWN ============
function cfPopulateFilterCategories() {
  var sel = document.getElementById('cfFilterCategory');
  if (!sel) return;

  sel.innerHTML = '';
  var allOpt = document.createElement('option');
  allOpt.value = 'all';
  allOpt.textContent = t('allCategories');
  sel.appendChild(allOpt);

  var allCats = CF_CATEGORIES.slice();
  var customCats = getCustomCategories();
  for (var c = 0; c < customCats.length; c++) {
    allCats.push({ key: customCats[c], icon: '🏷️' });
  }

  for (var i = 0; i < allCats.length; i++) {
    var opt = document.createElement('option');
    opt.value = allCats[i].key;
    opt.textContent = cfGetCategoryLabel(allCats[i].key);
    sel.appendChild(opt);
  }
}

// ============ TRANSACTION HISTORY ============
function cfRenderTransactions() {
  var container = document.getElementById('cfTxnList');
  if (!container) return;

  var txns = getCashFlowTransactions();
  var search = (document.getElementById('cfSearchInput') || {}).value || '';
  var filterType = (document.getElementById('cfFilterType') || {}).value || 'all';
  var filterCat = (document.getElementById('cfFilterCategory') || {}).value || 'all';

  // Filter
  var filtered = txns.filter(function(txn) {
    if (filterType !== 'all' && txn.type !== filterType) return false;
    if (filterCat !== 'all' && txn.category !== filterCat) return false;
    if (search) {
      var q = search.toLowerCase();
      var catLabel = cfGetCategoryLabel(txn.category).toLowerCase();
      var notes = (txn.notes || '').toLowerCase();
      var amount = String(txn.amount);
      var date = txn.date || '';
      if (catLabel.indexOf(q) === -1 && notes.indexOf(q) === -1 && amount.indexOf(q) === -1 && date.indexOf(q) === -1) {
        return false;
      }
    }
    return true;
  });

  container.innerHTML = '';

  if (filtered.length === 0) {
    container.innerHTML = '<div class="cf-no-txn" data-i18n="noTransactions">' + t('noTransactions') + '</div>';
    return;
  }

  // Show newest first (already sorted from backend)
  for (var i = 0; i < filtered.length; i++) {
    var txn = filtered[i];
    var isIncome = txn.type === 'income';
    var icon = cfGetCategoryIcon(txn.category);
    var catLabel = cfGetCategoryLabel(txn.category);

    var dateStr = '';
    try {
      var d = new Date(txn.date + 'T00:00:00');
      dateStr = d.toLocaleDateString(currentLang === 'en' ? 'en-IN' : 'hi-IN', {
        day: 'numeric', month: 'short'
      });
    } catch(e) {
      dateStr = txn.date;
    }

    var item = document.createElement('div');
    item.className = 'cf-txn-item';
    item.style.animationDelay = (i * 0.03) + 's';
    item.innerHTML =
      '<div class="cf-txn-icon ' + (isIncome ? 'cf-txn-icon-income' : 'cf-txn-icon-expense') + '">' + icon + '</div>' +
      '<div class="cf-txn-details">' +
        '<div class="cf-txn-cat">' + catLabel + '</div>' +
        '<div class="cf-txn-meta">' + dateStr + (txn.notes ? ' · ' + txn.notes : '') + '</div>' +
      '</div>' +
      '<div class="cf-txn-amount ' + (isIncome ? 'cf-income-val' : 'cf-expense-val') + '">' +
        (isIncome ? '+' : '-') + cfFormatCurrency(txn.amount) +
      '</div>';

    container.appendChild(item);
  }
}

// ============ REPORTS ============
function cfUpdateReports() {
  var txns = getCashFlowTransactions();
  var startDate = cfReportPeriod === 'weekly' ? cfGetStartOfWeek() : cfGetStartOfMonth();
  var today = cfGetToday();

  var periodTxns = txns.filter(function(txn) {
    return txn.date >= startDate && txn.date <= today;
  });

  var income = 0, expense = 0;
  var catTotals = {};

  for (var i = 0; i < periodTxns.length; i++) {
    var txn = periodTxns[i];
    var amt = Number(txn.amount) || 0;
    if (txn.type === 'income') income += amt;
    else expense += amt;

    var cat = txn.category || 'catOther';
    if (!catTotals[cat]) catTotals[cat] = 0;
    catTotals[cat] += amt;
  }

  var net = income - expense;

  var startD = new Date(startDate + 'T00:00:00');
  var todayD = new Date(today + 'T00:00:00');
  var days = Math.max(1, Math.ceil((todayD - startD) / (1000 * 60 * 60 * 24)) + 1);
  var dailyAvg = (income + expense) / days;

  var rIncome = document.getElementById('cfReportIncome');
  var rExpense = document.getElementById('cfReportExpense');
  var rNet = document.getElementById('cfReportNet');
  var rCount = document.getElementById('cfReportCount');
  var rDailyAvg = document.getElementById('cfReportDailyAvg');

  if (rIncome) rIncome.textContent = cfFormatCurrency(income);
  if (rExpense) rExpense.textContent = cfFormatCurrency(expense);
  if (rNet) {
    rNet.textContent = (net >= 0 ? '' : '- ') + cfFormatCurrency(Math.abs(net));
    rNet.style.color = net >= 0 ? 'var(--accent-green)' : 'var(--accent-red)';
  }
  if (rCount) rCount.textContent = periodTxns.length;
  if (rDailyAvg) rDailyAvg.textContent = cfFormatCurrency(Math.round(dailyAvg));

  cfRenderTopCategories(catTotals);
}

function cfRenderTopCategories(catTotals) {
  var container = document.getElementById('cfTopCategories');
  if (!container) return;

  var sorted = Object.keys(catTotals).sort(function(a, b) {
    return catTotals[b] - catTotals[a];
  });

  var maxAmt = sorted.length > 0 ? catTotals[sorted[0]] : 1;
  var colors = ['#3b82f6', '#8b5cf6', '#f59e0b', '#22c55e', '#ef4444', '#ec4899', '#14b8a6', '#f97316', '#6366f1'];

  container.innerHTML = '';

  var limit = Math.min(sorted.length, 5);
  for (var i = 0; i < limit; i++) {
    var cat = sorted[i];
    var pct = (catTotals[cat] / maxAmt) * 100;
    var color = colors[i % colors.length];

    var item = document.createElement('div');
    item.className = 'cf-top-cat-item';
    item.innerHTML =
      '<span class="cf-top-cat-label">' + cfGetCategoryIcon(cat) + ' ' + cfGetCategoryLabel(cat) + '</span>' +
      '<div class="cf-top-cat-bar-wrap">' +
        '<div class="cf-top-cat-bar" style="width:' + pct + '%; background:' + color + ';"></div>' +
      '</div>' +
      '<span class="cf-top-cat-amount">' + cfFormatCurrency(catTotals[cat]) + '</span>';

    container.appendChild(item);
  }

  if (sorted.length === 0) {
    container.innerHTML = '<div style="text-align:center; color:var(--text-muted); font-size:13px; padding:10px;">' + t('noTransactions') + '</div>';
  }
}

// ============ CHART (Pure Canvas) ============
function cfRenderChart() {
  var canvas = document.getElementById('cfChart');
  if (!canvas) return;

  var ctx = canvas.getContext('2d');
  var dpr = window.devicePixelRatio || 1;
  var rect = canvas.parentElement.getBoundingClientRect();
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  canvas.style.width = rect.width + 'px';
  canvas.style.height = rect.height + 'px';
  ctx.scale(dpr, dpr);

  var w = rect.width;
  var h = rect.height;

  var txns = getCashFlowTransactions();
  var days = [];
  var dayLabels = [];
  var incomeData = [];
  var expenseData = [];

  for (var d = 6; d >= 0; d--) {
    var date = new Date();
    date.setDate(date.getDate() - d);
    var dateStr = date.toISOString().split('T')[0];
    days.push(dateStr);

    var dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    if (currentLang === 'hi') dayNames = ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'];
    if (currentLang === 'mr') dayNames = ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'];
    dayLabels.push(dayNames[date.getDay()]);

    var dayIncome = 0, dayExpense = 0;
    for (var j = 0; j < txns.length; j++) {
      if (txns[j].date === dateStr) {
        if (txns[j].type === 'income') dayIncome += Number(txns[j].amount) || 0;
        else dayExpense += Number(txns[j].amount) || 0;
      }
    }
    incomeData.push(dayIncome);
    expenseData.push(dayExpense);
  }

  var maxVal = Math.max.apply(null, incomeData.concat(expenseData));
  if (maxVal === 0) maxVal = 1000;

  var padding = { top: 20, right: 15, bottom: 36, left: 10 };
  var chartW = w - padding.left - padding.right;
  var chartH = h - padding.top - padding.bottom;
  var barGroupWidth = chartW / 7;
  var barWidth = barGroupWidth * 0.3;
  var barGap = 3;

  ctx.clearRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  for (var g = 0; g <= 4; g++) {
    var y = padding.top + (chartH / 4) * g;
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(w - padding.right, y);
    ctx.stroke();
  }

  for (var i = 0; i < 7; i++) {
    var x = padding.left + i * barGroupWidth + barGroupWidth / 2;

    var incH = (incomeData[i] / maxVal) * chartH;
    var incX = x - barWidth - barGap / 2;
    var incY = padding.top + chartH - incH;

    var incGrad = ctx.createLinearGradient(0, incY, 0, incY + incH);
    incGrad.addColorStop(0, '#22c55e');
    incGrad.addColorStop(1, 'rgba(34, 197, 94, 0.3)');
    ctx.fillStyle = incGrad;
    cfRoundRect(ctx, incX, incY, barWidth, incH, 4);

    var expH = (expenseData[i] / maxVal) * chartH;
    var expX = x + barGap / 2;
    var expY = padding.top + chartH - expH;

    var expGrad = ctx.createLinearGradient(0, expY, 0, expY + expH);
    expGrad.addColorStop(0, '#ef4444');
    expGrad.addColorStop(1, 'rgba(239, 68, 68, 0.3)');
    ctx.fillStyle = expGrad;
    cfRoundRect(ctx, expX, expY, barWidth, expH, 4);

    ctx.fillStyle = '#64748b';
    ctx.font = '500 10px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(dayLabels[i], x, h - 8);
  }

  ctx.fillStyle = '#22c55e';
  cfRoundRect(ctx, w - 120, 6, 8, 8, 2);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 10px Inter, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(t('incomeChart'), w - 108, 14);

  ctx.fillStyle = '#ef4444';
  cfRoundRect(ctx, w - 60, 6, 8, 8, 2);
  ctx.fillStyle = '#94a3b8';
  ctx.fillText(t('expenseChart'), w - 48, 14);
}

function cfRoundRect(ctx, x, y, w, h, r) {
  if (h < 1) return;
  r = Math.min(r, h / 2, w / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();
}

// ============ CSV EXPORT ============
function cfExportCSV() {
  var txns = getCashFlowTransactions();
  if (txns.length === 0) return;

  var headers = ['Date', 'Type', 'Category', 'Amount', 'Notes'];
  var rows = [headers.join(',')];

  for (var i = 0; i < txns.length; i++) {
    var txn = txns[i];
    var row = [
      txn.date,
      txn.type,
      '"' + cfGetCategoryLabel(txn.category).replace(/"/g, '""') + '"',
      txn.amount,
      '"' + (txn.notes || '').replace(/"/g, '""') + '"'
    ];
    rows.push(row.join(','));
  }

  var csv = rows.join('\n');
  var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  var url = URL.createObjectURL(blob);
  var link = document.createElement('a');
  link.href = url;
  link.download = 'cashflow_' + cfGetToday() + '.csv';
  link.click();
  URL.revokeObjectURL(url);
}

// ============ REFRESH ALL ============
function cfRefreshAll() {
  // Load from backend, then update UI
  loadTransactionsFromBackend().then(function() {
    cfUpdateOverview();
    cfRenderTransactions();
    cfUpdateReports();
    setTimeout(cfRenderChart, 100);
  });
}

// ============ INITIALIZATION ============
document.addEventListener('DOMContentLoaded', function() {
  var typeIncome = document.getElementById('cfTypeIncome');
  var typeExpense = document.getElementById('cfTypeExpense');

  if (typeIncome) typeIncome.addEventListener('click', function() {
    cfSelectedType = 'income';
    typeIncome.classList.add('active');
    typeExpense.classList.remove('active');
  });
  if (typeExpense) typeExpense.addEventListener('click', function() {
    cfSelectedType = 'expense';
    typeExpense.classList.add('active');
    typeIncome.classList.remove('active');
  });

  var addBtn = document.getElementById('cfAddTxnBtn');
  var txnForm = document.getElementById('cfTxnForm');
  var cancelBtn = document.getElementById('cfCancelTxnBtn');

  if (addBtn) addBtn.addEventListener('click', function() {
    txnForm.style.display = 'block';
    addBtn.style.display = 'none';
    cfSelectedCategory = '';
    cfRenderCategories();
    document.getElementById('cfTxnAmount').value = '';
    document.getElementById('cfTxnDate').value = cfGetToday();
    document.getElementById('cfTxnNotes').value = '';
    cfSelectedType = 'income';
    if (typeIncome) { typeIncome.classList.add('active'); typeExpense.classList.remove('active'); }
    var msg = document.getElementById('cfFormMessage');
    if (msg) msg.style.display = 'none';
  });

  if (cancelBtn) cancelBtn.addEventListener('click', function() {
    txnForm.style.display = 'none';
    addBtn.style.display = 'flex';
  });

  // --- Save transaction (via API) ---
  var saveBtn = document.getElementById('cfSaveTxnBtn');
  if (saveBtn) saveBtn.addEventListener('click', function() {
    var amount = Number(document.getElementById('cfTxnAmount').value);
    var date = document.getElementById('cfTxnDate').value || cfGetToday();
    var notes = (document.getElementById('cfTxnNotes').value || '').trim();
    var msg = document.getElementById('cfFormMessage');

    if (!amount || amount <= 0) {
      if (msg) {
        msg.textContent = t('amountRequired');
        msg.className = 'form-message error';
        msg.style.display = 'block';
      }
      return;
    }

    var cat = cfSelectedCategory || CF_CATEGORIES[CF_CATEGORIES.length - 1].key;

    var txnData = {
      type: cfSelectedType,
      amount: amount,
      category: cat,
      date: date,
      notes: notes,
    };

    // Save to backend
    apiCreateTransaction(txnData).then(function(result) {
      if (result.success) {
        // Success feedback
        if (msg) {
          msg.textContent = t('txnSaved');
          msg.className = 'form-message success';
          msg.style.display = 'block';
        }

        // Close form after delay
        setTimeout(function() {
          txnForm.style.display = 'none';
          addBtn.style.display = 'flex';
          if (msg) msg.style.display = 'none';
        }, 800);

        cfRefreshAll();
      } else {
        if (msg) {
          msg.textContent = result.message || 'Error saving transaction';
          msg.className = 'form-message error';
          msg.style.display = 'block';
        }
      }
    });
  });

  // --- Search ---
  var searchInput = document.getElementById('cfSearchInput');
  if (searchInput) searchInput.addEventListener('input', cfRenderTransactions);

  // --- Filters ---
  var filterType = document.getElementById('cfFilterType');
  var filterCat = document.getElementById('cfFilterCategory');
  if (filterType) filterType.addEventListener('change', cfRenderTransactions);
  if (filterCat) filterCat.addEventListener('change', cfRenderTransactions);

  // --- Report tabs ---
  var reportWeekly = document.getElementById('cfReportWeekly');
  var reportMonthly = document.getElementById('cfReportMonthly');
  if (reportWeekly) reportWeekly.addEventListener('click', function() {
    cfReportPeriod = 'weekly';
    reportWeekly.classList.add('active');
    reportMonthly.classList.remove('active');
    cfUpdateReports();
  });
  if (reportMonthly) reportMonthly.addEventListener('click', function() {
    cfReportPeriod = 'monthly';
    reportMonthly.classList.add('active');
    reportWeekly.classList.remove('active');
    cfUpdateReports();
  });

  // --- CSV Export ---
  var exportBtn = document.getElementById('cfExportCSV');
  if (exportBtn) exportBtn.addEventListener('click', cfExportCSV);

  // --- Bottom Navigation ---
  var navDashboard = document.getElementById('navDashboard');
  var navCashFlow = document.getElementById('navCashFlow');
  var navInvoices = document.getElementById('navInvoices');

  function switchDashboardTab(tab) {
    var workerSection = document.getElementById('workerDashboardSection');
    var contractorSection = document.getElementById('contractorDashboardSection');
    var cashFlowSection = document.getElementById('cashFlowSection');
    var hiringSection = document.getElementById('hiringSection');
    var dashContent = document.querySelector('.dashboard-content');

    if (workerSection) workerSection.style.display = 'none';
    if (contractorSection) contractorSection.style.display = 'none';
    if (cashFlowSection) cashFlowSection.style.display = 'none';
    if (hiringSection) hiringSection.style.display = 'none';

    var navHireLocal = document.getElementById('navHire');
    var navPricingLocal = document.getElementById('navPricing');

    if (navDashboard) navDashboard.classList.remove('active');
    if (navCashFlow) navCashFlow.classList.remove('active');
    if (navInvoices) navInvoices.classList.remove('active');
    if (navHireLocal) navHireLocal.classList.remove('active');
    if (navPricingLocal) navPricingLocal.classList.remove('active');

    if (tab === 'dashboard') {
      if (navDashboard) navDashboard.classList.add('active');
      if (typeof selectedRole !== 'undefined') {
        if (selectedRole === 'worker') {
          if (workerSection) workerSection.style.display = 'block';
        } else {
          if (contractorSection) contractorSection.style.display = 'block';
        }
      }
    } else if (tab === 'cashflow') {
      if (navCashFlow) navCashFlow.classList.add('active');
      if (cashFlowSection) cashFlowSection.style.display = 'block';
      cfRenderCategories();
      cfPopulateFilterCategories();
      cfRefreshAll();
    } else if (tab === 'invoices') {
      if (navInvoices) navInvoices.classList.add('active');
      if (contractorSection) {
        contractorSection.style.display = 'block';
      }
    } else if (tab === 'hire') {
      if (navHireLocal) navHireLocal.classList.add('active');
      if (hiringSection) {
        hiringSection.style.display = 'block';
      }
    } else if (tab === 'pricing') {
      if (navPricingLocal) navPricingLocal.classList.add('active');
      if (workerSection) {
        workerSection.style.display = 'block';
        var pricingSec = document.getElementById('workerPricingSection');
        if (pricingSec) {
          setTimeout(function() {
            pricingSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 100);
        }
      }
    }
  }

  if (navDashboard) navDashboard.addEventListener('click', function() { switchDashboardTab('dashboard'); });
  if (navCashFlow) navCashFlow.addEventListener('click', function() { switchDashboardTab('cashflow'); });
  if (navInvoices) navInvoices.addEventListener('click', function() { switchDashboardTab('invoices'); });

  window.switchDashboardTab = switchDashboardTab;

  window.addEventListener('resize', function() {
    var cashFlowSection = document.getElementById('cashFlowSection');
    if (cashFlowSection && cashFlowSection.style.display !== 'none') {
      cfRenderChart();
    }
  });
});
