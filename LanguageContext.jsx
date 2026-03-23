"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

// 1. Define translations object
const translations = {
  hi: {
    appName: "Smart Construction",
    welcome: "स्वागत है",
    chooseRole: "आप कौन हैं? चुनें",
    worker: "मैं मजदूर हूँ",
    workerDesc: "दिहाड़ी / मिस्त्री",
    contractor: "मैं ठेकेदार हूँ",
    contractorDesc: "काम देने वाला",
    builder: "मैं बिल्डर हूँ",
    builderDesc: "प्रोजेक्ट मालिक",
    loginTitle: "लॉगिन करें",
    loginSubtitle: "अपनी ID और पासवर्ड डालें",
    idPlaceholder: "यूज़र ID",
    passwordPlaceholder: "पासवर्ड",
    login: "लॉगिन करें",
    switchToRegister: "नया अकाउंट बनाएं",
    langName: "हिंदी",
    langFlag: "🇮🇳",
  },
  mr: {
    appName: "Smart Construction",
    welcome: "स्वागत आहे",
    chooseRole: "तुम्ही कोण आहात? निवडा",
    worker: "मी मजूर आहे",
    workerDesc: "रोजंदारी / गवंडी",
    contractor: "मी ठेकेदार आहे",
    contractorDesc: "काम देणारा",
    builder: "मी बिल्डर आहे",
    builderDesc: "प्रोजेक्ट मालक",
    loginTitle: "लॉगिन करा",
    loginSubtitle: "तुमची ID आणि पासवर्ड टाका",
    idPlaceholder: "युजर ID",
    passwordPlaceholder: "पासवर्ड",
    login: "लॉगिन करा",
    switchToRegister: "नवीन खाते तयार करा",
    langName: "मराठी",
    langFlag: "🇮🇳",
  },
  en: {
    appName: "Smart Construction",
    welcome: "Welcome",
    chooseRole: "Who are you? Select your role",
    worker: "I am a Worker",
    workerDesc: "Daily wage / Mason",
    contractor: "I am a Contractor",
    contractorDesc: "Work provider",
    builder: "I am a Builder",
    builderDesc: "Project owner",
    loginTitle: "Login",
    loginSubtitle: "Enter your ID and password",
    idPlaceholder: "User ID",
    passwordPlaceholder: "Password",
    login: "Login",
    switchToRegister: "Create new account",
    langName: "English",
    langFlag: "🇬🇧",
  },
};

// 2. Create Context
const LanguageContext = createContext();

// 3. Provider Component
export function LanguageProvider({ children }) {
  const [currentLang, setCurrentLang] = useState("hi");
  const [mounted, setMounted] = useState(false);

  // Load language from localStorage on mount
  useEffect(() => {
    const savedLang = localStorage.getItem("smartConstructionLang");
    if (savedLang && translations[savedLang]) {
      setCurrentLang(savedLang);
    }
    setMounted(true);
  }, []);

  // Handle language change
  const setLanguage = (lang) => {
    setCurrentLang(lang);
    localStorage.setItem("smartConstructionLang", lang);
    document.documentElement.lang = lang === "en" ? "en" : "hi";
  };

  // Translation helper function
  const t = (key) => {
    return translations[currentLang]?.[key] || translations["en"]?.[key] || key;
  };

  // Prevent hydration mismatch by not rendering until mounted
  if (!mounted) {
    return null; /* Or a loading skeleton */
  }

  return (
    <LanguageContext.Provider value={{ currentLang, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

// 4. Custom Hook for easy access
export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
