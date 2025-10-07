import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../hooks/useI18n';

const ProfileSetup = ({ onComplete }) => {
    const { t } = useI18n();
    const { token } = useAuth();
    const [profile, setProfile] = useState({
        sex: '',
        age: '',
        preExistingConditions: '',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const API_URL = 'http://localhost:5000/api/profile/setup'; // New Backend API

    const handleChange = (e) => {
        const { name, value } = e.target;
        setProfile(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Basic validation
        if (!profile.sex || !profile.age) {
            setError("Please fill out all required fields.");
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`, // Send token for authentication
                },
                body: JSON.stringify(profile),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to save profile data.');
            }

            // Successfully saved profile, now call the parent completion function
            alert("Profile setup complete! You can now access all features.");
            onComplete(); 

        } catch (err) {
            console.error('Profile setup error:', err);
            setError(`Error: ${err.message}. Please try again.`);
        } finally {
            setLoading(false);
        }
    };

    const inputStyle = {
        padding: '10px', margin: '8px 0', border: '1px solid #ddd', borderRadius: '4px', width: '100%', boxSizing: 'border-box'
    };
    const selectStyle = { ...inputStyle, width: '100%' };
    const labelStyle = { display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#333' };
    const formContainerStyle = { padding: '20px', maxWidth: '400px', margin: '40px auto', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', borderRadius: '8px', backgroundColor: '#fff' };
    const submitButtonStyle = {
        width: '100%', padding: '12px', backgroundColor: '#4A148C', color: 'white', border: 'none', 
        borderRadius: '4px', cursor: loading ? 'default' : 'pointer', fontSize: '1rem', marginTop: '15px'
    };

    return (
        <div style={formContainerStyle}>
            <h2 style={{ color: '#4A148C', textAlign: 'center', marginBottom: '20px' }}>Complete Your Health Profile</h2>
            <p style={{ textAlign: 'center', color: '#555' }}>Please provide these details for personalized analysis.</p>

            <form onSubmit={handleSubmit}>
                {/* 1. Sex/Gender */}
                <div style={{ marginBottom: '15px' }}>
                    <label style={labelStyle}>Sex/Gender:</label>
                    <select
                        name="sex"
                        value={profile.sex}
                        onChange={handleChange}
                        style={selectStyle}
                        required
                    >
                        <option value="">Select...</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Transgender">Transgender/Non-binary</option>
                        <option value="Prefer Not to Say">Prefer Not to Say</option>
                    </select>
                </div>

                {/* 2. Age */}
                <div style={{ marginBottom: '15px' }}>
                    <label style={labelStyle}>Age Category:</label>
                    <select
                        name="age"
                        value={profile.age}
                        onChange={handleChange}
                        style={selectStyle}
                        required
                    >
                        <option value="">Select...</option>
                        <option value="0-12">Child (0-12)</option>
                        <option value="13-17">Teenager (13-17)</option>
                        <option value="18-35">Young Adult (18-35)</option>
                        <option value="36-55">Adult (36-55)</option>
                        <option value="56+">Senior (56+)</option>
                    </select>
                </div>

                {/* 3. Medical History */}
                <div style={{ marginBottom: '15px' }}>
                    <label style={labelStyle}>Describe Previous Medical History (Optional):</label>
                    <textarea
                        name="preExistingConditions"
                        value={profile.preExistingConditions}
                        onChange={handleChange}
                        placeholder="e.g., Asthma, Diabetes, High Blood Pressure, Allergies..."
                        rows="4"
                        style={inputStyle}
                    />
                </div>

                {error && <p style={{ color: 'red', textAlign: 'center' }}>{error}</p>}

                <button type="submit" disabled={loading} style={submitButtonStyle}>
                    {loading ? 'Saving...' : 'Save Profile & Continue'}
                </button>
            </form>
        </div>
    );
};

export default ProfileSetup;
