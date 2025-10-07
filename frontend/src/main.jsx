import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';

import './styles/index.css'; 

import { I18nProvider } from './context/I18nContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx'; 
import './hooks/useI18n'; 

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* Wrap App with both Providers */}
    <I18nProvider>
      <AuthProvider> 
        <App />
      </AuthProvider>
    </I18nProvider>
  </React.StrictMode>,
);