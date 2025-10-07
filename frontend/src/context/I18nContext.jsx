// src/context/I18nContext.jsx

import React, { createContext, useState } from 'react';

// 1. Create the Context object
export const I18nContext = createContext();

// Mock translation function for demonstration
const mockTranslate = (key, variables = {}) => {
  let text = key.replace(/_/g, ' '); // simple snake_case to space conversion

  // Replace placeholders like {filename}
  for (const [varKey, value] of Object.entries(variables)) {
    text = text.replace(`{${varKey}}`, value);
  }

  // A basic dictionary for the example component texts
  const dictionary = {
    // --- Global/System Keys ---
    backend_status_connected: `Backend status: Connected. Server says: ${variables.message}`,
    backend_status_error: `Backend ERROR: Could not connect or error received. (${variables.errorMsg})`,
    loading: "Loading...",

    // --- Header / Auth Keys (Fixing T[login button], T[signup button], T[welcome user]) ---
    welcome_user: `Welcome, ${variables.email}`,
    logout_button: "Logout",
    login_button: "Login",
    signup_button: "Sign Up",

    login_title: "Login to HealthMitra",
    register_title: "Create Account",
    email_placeholder: "Email Address",
    password_placeholder: "Password",
    no_account_text: "Don't have an account?",
    have_account_text: "Already have an account?",
    register_now: "Register Now",
    login_now: "Login Now",
    auth_required_title: "Access Restricted",
    auth_required_message: "Please login or sign up to view and use all features.",
    login_signup_cta: "Login / Sign Up",

    // --- Feature Titles (Fixing T[... title] keys) ---
    health_history_title: "Health History",
    wearable_panel_title: "Wearable Data",
    image_uploader_title: "Image Analyzer",
    symptom_chat_title: "Symptom Chat",

    // --- Health History / Chat (Already covered, adding for completeness) ---
    doctor: "Dr.",

    // --- Wearable Panel Keys (Fixing T[heart rate], T[sleep duration], etc.) ---
    status_connected: "(Connected)",
    heart_rate: "Heart Rate:",
    steps_count: "Steps:",
    sleep_duration: "Sleep Duration:",
    hours: "hours",
    last_sync: "Last Sync:",
    manual_sync_button: "Manual Sync",

    // --- Image Uploader Keys (Fixing T[upload button], T[upload success]) ---
    upload_button: "Upload & Analyze",
    upload_success: "File uploaded successfully! Analysis result will appear here.",
    upload_error: "Upload failed: ",
    no_file_chosen: "No file chosen",
    analysis_result: "Analysis Result:",

    // You can add the Symptom Analyzer title/description from the main page here if needed
    symptom_analyzer_description: "Analyze symptoms using AI and receive initial health suggestions.",
  };

  return dictionary[key] || `T[${text}]`; // Returns T[...] if key is not found
};

// 2. Create the Provider component
export const I18nProvider = ({ children }) => {
  const [locale, setLocale] = useState('en'); // Default language

  const value = {
    locale,
    t: mockTranslate, // The translation function
    setLocale,
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};