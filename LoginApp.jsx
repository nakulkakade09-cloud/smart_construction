"use client";

import React, { useState } from "react";
import { useLanguage } from "./LanguageContext";
import { motion, AnimatePresence } from "framer-motion";
import LanguageSelector from "./LanguageSelector";

export default function LoginApp() {
  const { t } = useLanguage();
  const [role, setRole] = useState(null);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans relative overflow-hidden flex flex-col items-center">
      {/* Background styling omitted for brevity, similar to vanilla styling */}
      
      {/* Top Bar */}
      <header className="w-full max-w-md px-6 py-4 flex justify-between items-center z-10 relative">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 bg-gradient-to-br from-amber-500 to-red-500 rounded flex items-center justify-center text-white">
            🏗️
          </div>
          <span className="font-bold text-sm">{t("appName")}</span>
        </div>
        <LanguageSelector />
      </header>

      {/* Main Content Area */}
      <main className="w-full max-w-md px-6 flex-1 flex flex-col z-10 relative">
        <AnimatePresence mode="wait">
          {!role ? (
            <motion.div
              key="roleSelect"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
              className="flex-1 flex flex-col pt-10"
            >
              <div className="text-center mb-10">
                <h1 className="text-3xl font-extrabold mb-2">{t("welcome")}</h1>
                <p className="text-slate-400">{t("chooseRole")}</p>
              </div>

              <div className="flex flex-col gap-4">
                <RoleCard
                  icon="🪖"
                  label={t("worker")}
                  desc={t("workerDesc")}
                  color="amber"
                  onClick={() => setRole("worker")}
                />
                <RoleCard
                  icon="📋"
                  label={t("contractor")}
                  desc={t("contractorDesc")}
                  color="blue"
                  onClick={() => setRole("contractor")}
                />
                <RoleCard
                  icon="🏗️"
                  label={t("builder")}
                  desc={t("builderDesc")}
                  color="purple"
                  onClick={() => setRole("builder")}
                />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="loginScreen"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              transition={{ duration: 0.3 }}
              className="flex-1 flex flex-col pt-6"
            >
              <button
                onClick={() => setRole(null)}
                className="w-10 h-10 border border-slate-700 bg-slate-800 rounded-full flex items-center justify-center mb-6 hover:bg-slate-700 transition"
              >
                <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M15 12H3m0 0l6-6m-6 6l6 6"/>
                </svg>
              </button>

              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold mb-2">{t("loginTitle")}</h2>
                <p className="text-slate-400">{t("loginSubtitle")}</p>
              </div>

              <div className="flex flex-col gap-3">
                <input
                  type="text"
                  placeholder={t("idPlaceholder")}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 focus:border-amber-500 focus:outline-none transition"
                />
                <input
                  type="password"
                  placeholder={t("passwordPlaceholder")}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 focus:border-amber-500 focus:outline-none transition"
                />
                <button className="w-full py-4 bg-gradient-to-br from-amber-500 to-red-500 rounded-xl font-bold text-white mt-2 hover:-translate-y-0.5 shadow-lg transition-transform">
                  {t("login")}
                </button>
                <button className="mt-4 text-amber-500 font-semibold text-sm hover:underline">
                  {t("switchToRegister")}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

function RoleCard({ icon, label, desc, color, onClick }) {
  const borderColors = {
    amber: "border-amber-500/30 hover:border-amber-500",
    blue: "border-blue-500/30 hover:border-blue-500",
    purple: "border-purple-500/30 hover:border-purple-500",
  };
  
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-4 bg-slate-800 border ${borderColors[color]} rounded-xl p-4 text-left transition hover:-translate-y-1 hover:shadow-lg`}
    >
      <div className="text-3xl">{icon}</div>
      <div className="flex-1">
        <h3 className="font-bold text-lg">{label}</h3>
        <p className="text-xs text-slate-400">{desc}</p>
      </div>
      <div className="text-slate-500">
        <svg fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" className="w-5 h-5">
           <path d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </button>
  );
}
