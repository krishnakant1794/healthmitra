import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx'; 
import { useI18n } from '../hooks/useI18n.js';

const AuthForm = ({ onClose }) => {
  const { t } = useI18n();
  const { login, register, loading, error, isAuthenticated } = useAuth();

  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError(null);

    let result;
    if (isLogin) {
      result = await login(email, password);
    } else {
      result = await register(email, password);
    }

    if (result.success) {
      onClose(); 
    } else {
      setLocalError(result.error);
    }
  };
  
  if (isAuthenticated) return null;

  const title = isLogin ? t('login_title') : t('register_title');
  const buttonText = isLogin ? t('login_button') : t('register_button');

  return (
    <div style={modalOverlayStyle} onClick={onClose}>
      <div style={modalContentStyle} onClick={e => e.stopPropagation()}>
        
        <h2 style={titleStyle}>{title}</h2>
        
        {(localError || error) && <p style={errorStyle}>{localError || error}</p>}

        <form onSubmit={handleSubmit} style={formStyle}>
          
          <input
            type="email"
            placeholder={t('email_placeholder')}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={inputStyle}
          />
          
          <input
            type="password"
            placeholder={t('password_placeholder')}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={inputStyle}
          />
          
          <button type="submit" disabled={loading} style={submitButtonStyle}>
            {loading ? t('loading') : buttonText}
          </button>
        </form>

        <p style={switchTextStyle}>
          {isLogin ? t('no_account_text') : t('have_account_text')}
          <span 
            onClick={() => {
                setIsLogin(!isLogin);
                setLocalError(null); 
            }} 
            style={switchButton}
          >
            {isLogin ? t('register_now') : t('login_now')}
          </span>
        </p>
        <button onClick={onClose} style={closeButtonStyle}>&times;</button>
      </div>
    </div>
  );
};

export default AuthForm;

// --- Inline Styles for Modal ---

const modalOverlayStyle = {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    display: 'flex', justifyContent: 'center', alignItems: 'center',
    zIndex: 1000,
};

const modalContentStyle = {
    backgroundColor: '#fff', padding: '30px', borderRadius: '12px',
    width: '90%', maxWidth: '400px',
    boxShadow: '0 8px 25px rgba(0, 0, 0, 0.2)',
    position: 'relative',
};

const titleStyle = {
    color: '#4A148C', fontSize: '1.75rem', marginBottom: '20px', textAlign: 'center'
};

const formStyle = {
    display: 'flex', flexDirection: 'column', gap: '15px',
};

const inputStyle = {
    padding: '12px', borderRadius: '6px', border: '1px solid #ddd', fontSize: '1rem'
};

const submitButtonStyle = {
    padding: '12px', borderRadius: '6px', border: 'none', 
    backgroundColor: '#4A148C', color: 'white', fontSize: '1rem',
    cursor: 'pointer', transition: 'background-color 0.2s',
    marginTop: '10px',
};

const errorStyle = {
    color: '#D32F2F', backgroundColor: '#FFEBEE', padding: '10px', 
    borderRadius: '6px', marginBottom: '15px', textAlign: 'center'
};

const switchTextStyle = {
    textAlign: 'center', marginTop: '20px', fontSize: '0.9rem'
};

const switchButton = {
    color: '#4A148C', fontWeight: 'bold', cursor: 'pointer', marginLeft: '5px',
    textDecoration: 'underline'
};

const closeButtonStyle = {
    position: 'absolute', top: '10px', right: '10px', 
    background: 'none', border: 'none', fontSize: '1.5rem', 
    cursor: 'pointer', color: '#aaa'
};