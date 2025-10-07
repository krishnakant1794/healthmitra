import React, { useState, useEffect } from 'react';
// Imports for feature components 
import HealthHistoryList from './components/features/HealthHistoryList.jsx'; 
import ImageUploader from './components/features/ImageUploader.jsx';
import SymptomChat from './components/features/SymptomChat.jsx';
import WearablePanel from './components/features/WearablePanel.jsx';
// Imports for Context and Hooks
import { useI18n } from './hooks/useI18n.js'; 
import { useAuth } from './context/AuthContext.jsx'; 
import AuthForm from './components/AuthForm.jsx'; 

// 🔥 NEW IMPORT: Assuming ProfileSetup is here
import ProfileSetup from './components/ProfileSetup.jsx'; 

const App = () => {
    const { t } = useI18n(); 
    const { user, logout, isAuthenticated, setAuthMode, lastAuthMode } = useAuth(); // Assuming setAuthMode and lastAuthMode are available in useAuth
    
    const [backendStatus, setBackendStatus] = useState("Checking connection...");
    const [showAuthModal, setShowAuthModal] = useState(false);
    
    // 🔥 NEW STATES for Navigation and Profile Check
    const [currentView, setCurrentView] = useState('DASHBOARD'); // DASHBOARD or PROFILE
    const [needsProfileSetup, setNeedsProfileSetup] = useState(false);

    // Connection Test useEffect 
    useEffect(() => {
        const API_URL = 'http://localhost:5000/'; 

        fetch(API_URL) 
            .then(res => {
                if (res.ok) {
                    return res.text();
                }
                throw new Error('Server responded, but not successfully.');
            })
            .then(data => {
                // Assuming t() can handle interpolation for backend status
                setBackendStatus(t('backend_status_connected', { message: data }));
            })
            .catch(error => {
                console.error("Fetch Error:", error);
                setBackendStatus(t('backend_status_error', { errorMsg: error.message }));
            });
    }, [t]); 
    
    // 🔥 Logic to check if profile setup is required after a successful registration
    useEffect(() => {
        // This check should only happen if the user just completed registration
        if (isAuthenticated && lastAuthMode === 'REGISTER') {
            // We set the needsProfileSetup flag and reset the lastAuthMode flag in context (ideally)
            setNeedsProfileSetup(true);
            setCurrentView('PROFILE');
        }
        // In a real app, you would fetch the user's data from the backend to check the 'profile_complete' flag.
    }, [isAuthenticated, lastAuthMode]);

    // Handlers
    const handleOpenAuth = (mode) => {
        // Assuming your AuthContext or AuthForm handles setting the mode (LOGIN/REGISTER)
        // If your useAuth exposes a setAuthMode, use it here. If not, pass mode via props to AuthForm.
        setShowAuthModal(true);
        // If setAuthMode is available: setAuthMode(mode);
    };

    const handleAuthSuccess = () => {
        setShowAuthModal(false);
        // If the last action was a REGISTER, the useEffect above will handle redirection.
        // If the last action was LOGIN, they go straight to the dashboard.
        setCurrentView('DASHBOARD');
    };
    
    const handleLogout = () => {
        logout();
        setCurrentView('DASHBOARD'); // Reset view on logout
    }

    // 🔥 Handler for when profile setup is complete
    const handleProfileSetupComplete = () => {
        setNeedsProfileSetup(false);
        setCurrentView('DASHBOARD');
    };

    // --- Rendering Logic ---

    const renderMainContent = () => {
        // 1. Unauthenticated View
        if (!isAuthenticated) {
            return (
                <div style={unauthenticatedStyle}>
                    <h2>{t('auth_required_title')}</h2>
                    <p>{t('auth_required_message')}</p>
                    <button 
                        onClick={() => handleOpenAuth('LOGIN')} 
                        style={{...primaryButtonStyle, padding: '12px 25px'}}
                    >
                        {t('login_signup_cta')}
                    </button>
                </div>
            );
        }
        
        // 2. Profile Setup View (for new users or when navigated to)
        if (needsProfileSetup || currentView === 'PROFILE') {
            // Check if the ProfileSetup component file path is correct
            return <ProfileSetup onComplete={handleProfileSetupComplete} />;
        }

        // 3. Authenticated Dashboard View
        return (
            <div style={mainStyle}>
                
                {/* Row 1: Health History & Wearable */}
                <div style={featureRowStyle}>
                    <div style={columnStyle}>
                        <HealthHistoryList />
                    </div>
                    <div style={columnStyle}>
                        <WearablePanel />
                    </div>
                </div>
                
                {/* Row 2: Uploader & Chat */}
                <div style={featureRowStyle}>
                    <div style={columnStyle}>
                        <ImageUploader />
                    </div>
                    <div style={columnStyle}>
                        <SymptomChat />
                    </div>
                </div>
            </div>
        );
    };

    // --- Component Return ---

    return (
        <div className="app-container" style={appContainerStyle}>
            
            {/* Visual Backend Status Indicator */}
            <div style={statusBarStyle(backendStatus)}>
                {backendStatus}
            </div>

            {/* Header/Navbar (Updated to include Profile button and navigation) */}
            <header className="app-header" style={headerStyle}>
                <h1 style={{ fontSize: '1.8rem', color: '#4A148C' }}>HealthMitra</h1>
                <nav style={{ display: 'flex', alignItems: 'center' }}>
                    {isAuthenticated ? (
                        <>
                            {/* Logged In State */}
                            <span style={{ marginRight: '15px', fontWeight: 'bold', color: '#666' }}>
                                {/* Assuming 'user' object is available from useAuth */}
                                {t('welcome_user', { email: user?.email || 'User' })}
                            </span>
                            
                            {/* 🔥 NEW: Navigation Buttons */}
                            <button 
                                onClick={() => setCurrentView('DASHBOARD')}
                                style={{ ...navButtonStyle, ...(currentView === 'DASHBOARD' && primaryButtonStyle) }}
                            >
                                Dashboard
                            </button>
                            <button 
                                onClick={() => setCurrentView('PROFILE')}
                                style={{ ...navButtonStyle, ...(currentView === 'PROFILE' && primaryButtonStyle) }}
                            >
                                Profile
                            </button>

                            <button onClick={handleLogout} style={{ ...navButtonStyle, backgroundColor: '#B71C1C', color: 'white' }}>
                                {t('logout_button')}
                            </button>
                        </>
                    ) : (
                        <>
                            {/* Logged Out State */}
                            <button onClick={() => handleOpenAuth('LOGIN')} style={navButtonStyle}>{t('login_button')}</button>
                            <button onClick={() => handleOpenAuth('REGISTER')} style={{ ...navButtonStyle, ...primaryButtonStyle }}>{t('signup_button')}</button>
                        </>
                    )}
                </nav>
            </header>

            {/* Main Content */}
            {renderMainContent()}
            
            {/* Authentication Modal */}
            {showAuthModal && (
                <AuthForm 
                    onClose={() => setShowAuthModal(false)} 
                    // You need to ensure AuthForm can handle success callback
                    onSuccess={handleAuthSuccess}
                />
            )}
            
        </div>
    );
};

export default App;

// ------------------------------------
// Inline Styles (Maintained for layout consistency)
// ------------------------------------

const appContainerStyle = {
    minHeight: '100vh',
    backgroundColor: '#f8f8f8',
};

const statusBarStyle = (status) => ({
    padding: '8px 20px',
    fontSize: '0.9rem',
    fontWeight: 'bold',
    color: '#333',
    backgroundColor: status.includes('Connected') ? '#e6ffe6' : '#fff0f0',
    borderBottom: status.includes('Connected') ? '2px solid #00c853' : '2px solid #ff4444',
});

const headerStyle = {
    display: 'flex', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    padding: '15px 30px', 
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    backgroundColor: '#ffffff',
};

const navButtonStyle = { 
    margin: '0 5px', 
    padding: '10px 18px', 
    cursor: 'pointer',
    border: '1px solid #ccc',
    borderRadius: '8px',
    backgroundColor: '#fff',
    transition: 'all 0.2s',
    fontWeight: '500',
    fontSize: '1rem',
};

const primaryButtonStyle = {
    backgroundColor: '#4A148C',
    color: 'white',
    border: '1px solid #4A148C',
    boxShadow: '0 2px 5px rgba(74, 20, 140, 0.3)',
};

const mainStyle = { 
    padding: '30px', 
    maxWidth: '1400px', 
    margin: '0 auto' 
};

const featureRowStyle = { 
    display: 'flex', 
    gap: '30px', 
    marginBottom: '30px',
    flexWrap: 'wrap', 
};

const columnStyle = { 
    flex: 1, 
    minWidth: '400px', 
    minHeight: '350px', 
    border: '1px solid #e0e0e0', 
    borderRadius: '10px',
    padding: '20px',
    boxShadow: '0 4px 8px rgba(0,0,0,0.05)',
    backgroundColor: '#ffffff'
};

const unauthenticatedStyle = {
    textAlign: 'center',
    padding: '100px 20px',
    backgroundColor: '#ffffff',
    margin: '30px auto',
    maxWidth: '600px',
    borderRadius: '10px',
    boxShadow: '0 4px 8px rgba(0,0,0,0.05)',
    border: '1px solid #e0e0e0'
};