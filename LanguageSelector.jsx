"use client";

import React, { useState } from "react";
import { useLanguage } from "./LanguageContext";
import { motion, AnimatePresence } from "framer-motion";

export default function LanguageSelector() {
  const { currentLang, setLanguage, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);

  const toggleDropdown = () => setIsOpen(!isOpen);

  const handleSelect = (lang) => {
    setLanguage(lang);
    setIsOpen(false);
  };

  return (
    <div className="relative z-50">
      {/* Dropdown Toggle Button */}
      <button
        onClick={toggleDropdown}
        className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-full text-sm font-medium text-slate-100 hover:bg-slate-700 transition"
      >
        <span className="text-base">
          {currentLang === "en" ? "🇬🇧" : "🇮🇳"}
        </span>
        <span>{t("langName")}</span>
        <svg
          className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Animated Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 mt-2 w-40 bg-slate-800 border border-slate-700 rounded-xl overflow-hidden shadow-xl"
          >
            {/* Hindi */}
            <button
              onClick={() => handleSelect("hi")}
              className="flex w-full items-center justify-between px-3 py-2.5 text-sm hover:bg-slate-700 transition"
            >
              <div className="flex flex-row items-center gap-2">
                <span className="text-lg">🇮🇳</span> <span>हिंदी</span>
              </div>
              {currentLang === "hi" && <span className="text-amber-500 font-bold">✓</span>}
            </button>

            {/* Marathi */}
            <button
              onClick={() => handleSelect("mr")}
              className="flex w-full items-center justify-between px-3 py-2.5 text-sm hover:bg-slate-700 transition"
            >
              <div className="flex items-center gap-2">
                <span className="text-lg">🇮🇳</span> <span>मराठी</span>
              </div>
              {currentLang === "mr" && <span className="text-amber-500 font-bold">✓</span>}
            </button>

            {/* English */}
            <button
              onClick={() => handleSelect("en")}
              className="flex w-full items-center justify-between px-3 py-2.5 text-sm hover:bg-slate-700 transition"
            >
              <div className="flex items-center gap-2">
                <span className="text-lg">🇬🇧</span> <span>English</span>
              </div>
              {currentLang === "en" && <span className="text-amber-500 font-bold">✓</span>}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
