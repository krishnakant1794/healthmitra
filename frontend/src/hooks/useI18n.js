// src/hooks/useI18n.js

import { useContext } from 'react';
// Assuming you have an I18nContext set up
import { I18nContext } from '../context/I18nContext'; 

/**
 * A custom hook to access internationalization functions.
 * @returns {{t: (key: string, variables?: object) => string, locale: string}}
 */
export const useI18n = () => {
  const context = useContext(I18nContext);

  if (context === undefined) {
    throw new Error('useI18n must be used within an I18nProvider');
  }

  // 't' is the translation function, 'locale' is the current language
  return { 
      t: context.t, 
      locale: context.locale 
  };
};

// --- Example usage within a component:
// import { useI18n } from '../hooks/useI18n';
// const { t } = useI18n();
// <div>{t('welcome_message')}</div>