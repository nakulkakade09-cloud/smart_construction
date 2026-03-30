/**
 * i18n.js - Internationalization Module for Smart Construction OS
 * Supports: Hindi (hi), Marathi (mr), English (en)
 * Default: Hindi
 */

const translations = {
  hi: {
    appName: "Smart Construction",
    greeting: "नमस्ते",
    welcome: "स्वागत है",
    chooseRole: "आप कौन हैं? चुनें",
    worker: "मैं मजदूर हूँ",
    workerDesc: "दिहाड़ी / मिस्त्री",
    contractor: "मैं ठेकेदार हूँ",
    contractorDesc: "काम देने वाला",
    builder: "मैं बिल्डर हूँ",
    builderDesc: "प्रोजेक्ट मालिक",
    poweredBy: "Smart Construction OS द्वारा संचालित",
    loginTitle: "लॉगिन करें",
    registerTitle: "रजिस्टर करें",
    loginSubtitle: "अपनी ID और पासवर्ड डालें",
    registerSubtitle: "नया अकाउंट बनाएं",
    idPlaceholder: "यूज़र ID",
    passwordPlaceholder: "पासवर्ड",
    namePlaceholder: "अपना नाम",
    confirmPasswordPlaceholder: "पासवर्ड दोबारा डालें",
    login: "लॉगिन करें",
    register: "रजिस्टर करें",
    or: "या",
    switchToRegister: "नया अकाउंट बनाएं",
    switchToLogin: "पहले से अकाउंट है? लॉगिन करें",
    secure: "आपकी जानकारी सुरक्षित है",
    welcomeIn: "स्वागत है!",
    goToDashboard: "डैशबोर्ड पर जाएं",
    roleWorker: "मजदूर",
    roleContractor: "ठेकेदार",
    roleBuilder: "बिल्डर",
    loggedAs: "आप __ROLE__ के रूप में लॉगिन हैं",
    langName: "हिंदी",
    langFlag: "🇮🇳",
    errorIdRequired: "ID डालें",
    errorPasswordRequired: "पासवर्ड डालें",
    errorNameRequired: "नाम डालें",
    errorPasswordMismatch: "पासवर्ड मेल नहीं खाता",
    errorPasswordShort: "पासवर्ड कम से कम 4 अक्षर",
    errorUserExists: "यह ID पहले से है",
    errorInvalidLogin: "गलत ID या पासवर्ड",
    successRegistered: "रजिस्टर हो गया! अब लॉगिन करें",
    logout: "लॉगआउट",
    statusText: "अपना आज का टारगेट सेट करें",
    todaysTarget: "आज का टारगेट (₹)",
    achieved: "कमाई",
    achieved_label: "कमाई",
    remaining: "बाकी",
    expenses_label: "खर्च",
    profitLabel: "कुल मुनाफा",
    saveRecord: "आज का रिकॉर्ड सेव करें",
    history: "पिछला रिकॉर्ड",
    noRecords: "कोई रिकॉर्ड नहीं",
    performance: "प्रदर्शन ग्राफ",
    searchInvoice: "सर्च (ID, GST, Date)...",
    newInvoice: "+ नया इनवॉइस",
    noInvoices: "कोई इनवॉइस नहीं है",
    newInvoiceTitle: "नया इनवॉइस",
    tabPhotoOnly: "फोटो",
    tabManualEntry: "मैनुअल",
    uploadPhotoRequired: "कैमरा से फोटो लें या अपलोड करें",
    aiScanningMsg: "AI स्कैन कर रहा है...",
    supplierName: "सप्लायर का नाम",
    materialName: "सामग्री",
    amountPlaceholder: "रकम (₹)",
    gstPlaceholder: "GST नंबर (वैकल्पिक)",
    uploadPhotoOptional: "फोटो (वैकल्पिक)",
    saveInvoice: "सेव करें",
    cancelBtn: "रद्द करें",
  },
  mr: {
    appName: "Smart Construction",
    greeting: "नमस्कार",
    welcome: "स्वागत आहे",
    chooseRole: "तुम्ही कोण आहात? निवडा",
    worker: "मी मजूर आहे",
    workerDesc: "रोजंदारी / गवंडी",
    contractor: "मी ठेकेदार आहे",
    contractorDesc: "काम देणारा",
    builder: "मी बिल्डर आहे",
    builderDesc: "प्रोजेक्ट मालक",
    poweredBy: "Smart Construction OS द्वारा संचालित",
    loginTitle: "लॉगिन करा",
    registerTitle: "नोंदणी करा",
    loginSubtitle: "तुमची ID आणि पासवर्ड टाका",
    registerSubtitle: "नवीन खाते तयार करा",
    idPlaceholder: "युजर ID",
    passwordPlaceholder: "पासवर्ड",
    namePlaceholder: "तुमचे नाव",
    confirmPasswordPlaceholder: "पासवर्ड पुन्हा टाका",
    login: "लॉगिन करा",
    register: "नोंदणी करा",
    or: "किंवा",
    switchToRegister: "नवीन खाते तयार करा",
    switchToLogin: "आधीच खाते आहे? लॉगिन करा",
    secure: "तुमची माहिती सुरक्षित आहे",
    welcomeIn: "स्वागत आहे!",
    goToDashboard: "डॅशबोर्डवर जा",
    roleWorker: "मजूर",
    roleContractor: "ठेकेदार",
    roleBuilder: "बिल्डर",
    loggedAs: "तुम्ही __ROLE__ म्हणून लॉगिन आहात",
    langName: "मराठी",
    langFlag: "🇮🇳",
    errorIdRequired: "ID टाका",
    errorPasswordRequired: "पासवर्ड टाका",
    errorNameRequired: "नाव टाका",
    errorPasswordMismatch: "पासवर्ड जुळत नाही",
    errorPasswordShort: "पासवर्ड किमान 4 अक्षरे",
    errorUserExists: "ही ID आधीच आहे",
    errorInvalidLogin: "चुकीची ID किंवा पासवर्ड",
    successRegistered: "नोंदणी झाली! आता लॉगिन करा",
    logout: "लॉगआउट",
    statusText: "तुमचा आजचा टार्गेट सेट करा",
    todaysTarget: "आजचा टार्गेट (₹)",
    achieved: "कमाई",
    achieved_label: "कमाई",
    remaining: "उर्वरित",
    expenses_label: "खर्च",
    profitLabel: "एकूण नफा",
    saveRecord: "आजचा रेकॉर्ड सेव करा",
    history: "मागील रेकॉर्ड",
    noRecords: "कोणताही रेकॉर्ड नाही",
    performance: "कामगिरी ग्राफ",
    searchInvoice: "शोधा (ID, GST, Date)...",
    newInvoice: "+ नवीन इनव्हॉइस",
    noInvoices: "कोणतेही इनव्हॉइस नाहीत",
    newInvoiceTitle: "नवीन इनव्हॉइस",
    tabPhotoOnly: "फोटो",
    tabManualEntry: "मॅन्युअल",
    uploadPhotoRequired: "कॅमेऱ्यातून फोटो घ्या किंवा अपलोड करा",
    aiScanningMsg: "AI स्कॅन करत आहे...",
    supplierName: "सप्लायरचे नाव",
    materialName: "सामग्री",
    amountPlaceholder: "रक्कम (₹)",
    gstPlaceholder: "GST नंबर (पर्यायी)",
    uploadPhotoOptional: "फोटो (पर्यायी)",
    saveInvoice: "सेव करा",
    cancelBtn: "रद्द करा",
  },
  en: {
    appName: "Smart Construction",
    greeting: "Hello",
    welcome: "Welcome",
    chooseRole: "Who are you? Select your role",
    worker: "I am a Worker",
    workerDesc: "Daily wage / Mason",
    contractor: "I am a Contractor",
    contractorDesc: "Work provider",
    builder: "I am a Builder",
    builderDesc: "Project owner",
    poweredBy: "Powered by Smart Construction OS",
    loginTitle: "Login",
    registerTitle: "Register",
    loginSubtitle: "Enter your ID and password",
    registerSubtitle: "Create a new account",
    idPlaceholder: "User ID",
    passwordPlaceholder: "Password",
    namePlaceholder: "Your name",
    confirmPasswordPlaceholder: "Confirm password",
    login: "Login",
    register: "Register",
    or: "or",
    switchToRegister: "Create new account",
    switchToLogin: "Already have an account? Login",
    secure: "Your information is secure",
    welcomeIn: "Welcome!",
    goToDashboard: "Go to Dashboard",
    roleWorker: "Worker",
    roleContractor: "Contractor",
    roleBuilder: "Builder",
    loggedAs: "You are logged in as __ROLE__",
    langName: "English",
    langFlag: "🇬🇧",
    errorIdRequired: "Enter ID",
    errorPasswordRequired: "Enter password",
    errorNameRequired: "Enter name",
    errorPasswordMismatch: "Passwords don't match",
    errorPasswordShort: "Password must be at least 4 characters",
    errorUserExists: "This ID already exists",
    errorInvalidLogin: "Wrong ID or password",
    successRegistered: "Registered! Now login",
    logout: "Logout",
    statusText: "Set today's target",
    todaysTarget: "Today's Target (₹)",
    achieved: "Achieved",
    achieved_label: "Achieved",
    remaining: "Remaining",
    expenses_label: "Expenses",
    profitLabel: "Profit",
    saveRecord: "Save Today's Record",
    history: "History",
    noRecords: "No records",
    performance: "Performance",
    searchInvoice: "Search (ID, GST, Date)...",
    newInvoice: "+ New Invoice",
    noInvoices: "No invoices found",
    newInvoiceTitle: "New Invoice",
    tabPhotoOnly: "Photo Only",
    tabManualEntry: "Manual Entry",
    uploadPhotoRequired: "Upload Photo (Required)",
    aiScanningMsg: "AI Scanning Text...",
    supplierName: "Supplier Name",
    materialName: "Material Name",
    amountPlaceholder: "Amount (₹)",
    gstPlaceholder: "GST Number (Optional)",
    uploadPhotoOptional: "Upload Photo (Optional)",
    saveInvoice: "Save Invoice",
    cancelBtn: "Cancel",
  }
};

// Current language - load from localStorage or default to Hindi
let currentLang = localStorage.getItem('lang') || 'hi';

/**
 * Get a translation string by key, with optional placeholder replacements
 */
function t(key, replacements) {
  replacements = replacements || {};
  let str = (translations[currentLang] && translations[currentLang][key])
    || (translations['en'] && translations['en'][key])
    || key;
  for (var placeholder in replacements) {
    if (replacements.hasOwnProperty(placeholder)) {
      str = str.replace('__' + placeholder + '__', replacements[placeholder]);
    }
  }
  return str;
}

/**
 * Update ALL elements with data-i18n and data-placeholder-i18n attributes
 */
function updateAllTranslations() {
  // Update text content
  var elements = document.querySelectorAll('[data-i18n]');
  for (var i = 0; i < elements.length; i++) {
    var key = elements[i].getAttribute('data-i18n');
    elements[i].textContent = t(key);
  }

  // Update placeholders
  var placeholders = document.querySelectorAll('[data-placeholder-i18n]');
  for (var j = 0; j < placeholders.length; j++) {
    var pKey = placeholders[j].getAttribute('data-placeholder-i18n');
    placeholders[j].placeholder = t(pKey);
  }

  // Update html lang attribute
  document.documentElement.lang = currentLang === 'en' ? 'en' : 'hi';
}

/**
 * Set language, persist to localStorage, and update entire UI
 */
function setLanguage(lang) {
  currentLang = lang;
  localStorage.setItem('lang', lang);

  // Update active pill styling for new UX
  var langs = ['hi', 'mr', 'en'];
  for (var i = 0; i < langs.length; i++) {
    var pill = document.getElementById('pill-' + langs[i]);
    if (pill) {
      if (langs[i] === lang) {
        pill.classList.add('active');
      } else {
        pill.classList.remove('active');
      }
    }
  }

  // Update ALL translatable text on the page
  updateAllTranslations();

  // Update dashboard role text if applicable
  if (typeof updateDashboardRole === 'function') {
    updateDashboardRole();
  }

  // Re-render finance history with updated language labels
  if (typeof renderFinanceHistory === 'function') {
    renderFinanceHistory();
  }
}
