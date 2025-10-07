// src/features/WearablePanel.jsx (Functional implementation)

import React, { useState, useEffect } from 'react';
import { useI18n } from '../../hooks/useI18n.js';
import { useAuth } from '../../context/AuthContext.jsx'; 

const WearablePanel = () => {
    const { t } = useI18n();
    const { isAuthenticated } = useAuth();
    
    // Initial mock data state
    const [wearableData, setWearableData] = useState({
        heartRate: 72,
        steps: 8500,
        sleep: 7.5,
        lastSync: new Date(),
    });
    const [syncing, setSyncing] = useState(false);

    // Helper to generate new random mock data
    const generateMockData = () => ({
        heartRate: Math.floor(Math.random() * (100 - 60 + 1)) + 60, // 60-100 BPM
        steps: Math.floor(Math.random() * (12000 - 4000 + 1)) + 4000, // 4k-12k Steps
        sleep: (Math.random() * (9 - 6) + 6).toFixed(1), // 6.0 - 9.0 hours
        lastSync: new Date(),
    });

    const handleManualSync = () => {
        if (!isAuthenticated) return;

        setSyncing(true);
        // Simulate an API call delay
        setTimeout(() => {
            setWearableData(generateMockData());
            setSyncing(false);
            alert("Wearable data successfully synced!");
        }, 1500); // 1.5 second delay
    };

    const formatTime = (date) => {
        // Formats time like: 10:27:19 PM
        return date.toLocaleTimeString('en-US', { hour12: true });
    };

    return (
        <div style={containerStyle}>
            <h3>{t('wearable_panel_title')} {t('status_connected')}</h3>
            
            {isAuthenticated ? (
                <div>
                    <div style={dataRowStyle}>
                        <span style={labelStyle}>{t('heart_rate')}</span>
                        <span style={valueStyle}>{wearableData.heartRate} BPM</span>
                    </div>
                    
                    <div style={dataRowStyle}>
                        <span style={labelStyle}>{t('steps_count')}</span>
                        <span style={valueStyle}>{wearableData.steps}</span>
                    </div>

                    <div style={dataRowStyle}>
                        <span style={labelStyle}>{t('sleep_duration')}</span>
                        <span style={valueStyle}>{wearableData.sleep} {t('hours')}</span>
                    </div>
                    
                    <p style={syncTextStyle}>
                        {t('last_sync')} {formatTime(wearableData.lastSync)}
                    </p>

                    <button 
                        onClick={handleManualSync}
                        disabled={syncing}
                        style={syncButtonStyle}
                    >
                        {syncing ? t('loading') : t('manual_sync_button')}
                    </button>
                </div>
            ) : (
                <p>Log in to view your wearable device data.</p>
            )}
        </div>
    );
};

export default WearablePanel;

// --- Inline Styles ---
const containerStyle = { padding: '10px' };
const dataRowStyle = { 
    display: 'flex', justifyContent: 'space-between', 
    marginBottom: '10px', fontSize: '1.1rem' 
};
const labelStyle = { fontWeight: 'bold' };
const valueStyle = { color: '#4A148C' };
const syncTextStyle = { fontSize: '0.9rem', color: '#777', marginTop: '15px' };
const syncButtonStyle = {
    padding: '8px 15px', backgroundColor: '#00C853', color: 'white',
    border: 'none', borderRadius: '4px', cursor: 'pointer', marginTop: '10px',
    transition: '0.2s',
};