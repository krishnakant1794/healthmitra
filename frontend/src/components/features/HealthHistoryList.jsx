// src/features/HealthHistoryList.jsx (Updated to fetch real data)

import React, { useState, useEffect } from 'react';
import { useI18n } from '../../hooks/useI18n.js';
import { useAuth } from '../../context/AuthContext.jsx'; // 👈 Import Auth Context

const HealthHistoryList = () => {
    const { t } = useI18n();
    const { token, isAuthenticated } = useAuth(); // 👈 Get token and auth status
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!isAuthenticated) {
            setLoading(false);
            setHistory([]);
            return;
        }

        const fetchHistory = async () => {
            setLoading(true);
            setError(null);
            
            // ⚠️ API Endpoint check karein: Yeh /api/history hona chahiye
            const API_URL = 'http://localhost:5000/api/history'; 

            try {
                const response = await fetch(API_URL, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`, // 👈 Token bhejna zaruri hai
                        'Content-Type': 'application/json',
                    },
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.message || 'Failed to fetch health history.');
                }

                const data = await response.json();
                setHistory(data);
                
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, [isAuthenticated, token, t]); // Rerun when auth state or token changes

    // Data rendering logic
    const renderHistory = () => {
        // ... (loading, error, length checks remain the same)
        if (loading) return <p>Loading history...</p>;
        if (error) return <p style={{ color: 'red' }}>Error: {error}</p>;
        if (history.length === 0) return <p>No health records found.</p>;

        return (
            <ul>
                {history.map((record, index) => (
                    <li key={index} style={{ marginBottom: '15px' }}>
                        <div style={{ fontWeight: 'bold' }}>
                            {record.date}: {record.type} ({t('doctor')}: {record.doctor})
                        </div>
                        {/* 👈 Added notes display */}
                        <div style={{ fontSize: '0.9em', color: '#555' }}>
                            Notes: {record.notes}
                        </div>
                    </li>
                ))}
            </ul>
        );
    };

    return (
        <div style={cardStyle}>
            <h3>{t('health_history_title')}</h3>
            {renderHistory()}
        </div>
    );
};

export default HealthHistoryList;

// Simple inline style (can be removed later)
const cardStyle = { 
    // This style should match the columnStyle in App.jsx but is included here 
    // for demonstration purposes if you test the component directly.
};