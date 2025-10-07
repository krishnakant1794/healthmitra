import React from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useI18n } from '../hooks/useI18n.js';

const Header = ({ isAuthenticated, openAuthModal, onNavigate, currentView }) => {
    const { t } = useI18n();
    const { currentUser, signOutUser } = useAuth();
    
    // Mock user email if not available
    const userEmail = currentUser?.email || 'User';

    const handleSignOut = () => {
        signOutUser();
        onNavigate('DASHBOARD'); // Go back to dashboard view after logout
    };
    
    const navButtonStyle = (isActive) => ({
        padding: '8px 15px', 
        marginLeft: '10px',
        backgroundColor: isActive ? '#6A1B9A' : '#4A148C', // Darker purple when active
        color: 'white', 
        border: 'none', 
        borderRadius: '20px', 
        cursor: 'pointer',
        fontSize: '0.9rem',
        transition: 'background-color 0.3s'
    });

    return (
        <header style={headerStyle}>
            <div style={logoStyle}>
                HealthMitra
            </div>
            
            <div style={authControlsStyle}>
                {isAuthenticated ? (
                    <>
                        <span style={welcomeTextStyle}>{t('welcome_user', { email: userEmail })}</span>
                        
                        {/* 🔥 NEW: Profile Button */}
                        <button 
                            onClick={() => onNavigate('PROFILE')}
                            style={navButtonStyle(currentView === 'PROFILE')}
                        >
                            Profile
                        </button>
                        
                        <button 
                            onClick={() => onNavigate('DASHBOARD')}
                            style={navButtonStyle(currentView === 'DASHBOARD')}
                        >
                            Dashboard
                        </button>

                        <button onClick={handleSignOut} style={logoutButtonStyle}>
                            {t('logout_button')}
                        </button>
                    </>
                ) : (
                    <>
                        <button onClick={() => openAuthModal('LOGIN')} style={authButtonStyle}>
                            {t('login_button')}
                        </button>
                        <button onClick={() => openAuthModal('REGISTER')} style={authButtonStyle}>
                            {t('signup_button')}
                        </button>
                    </>
                )}
            </div>
        </header>
    );
};

export default Header;

// ... (Styles remain the same)
