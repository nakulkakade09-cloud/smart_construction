"use client";

import React from "react";
import { LanguageProvider } from "./LanguageContext";
import LoginApp from "./LoginApp";

export default function App() {
  return (
    // Wrap the entire application in the LanguageProvider
    // so any component can access the translations via useLanguage()
    <LanguageProvider>
      <LoginApp />
    </LanguageProvider>
  );
}
