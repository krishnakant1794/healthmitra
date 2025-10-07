// src/features/ImageUploader.jsx (Functional implementation)

import React, { useState } from 'react';
import { useI18n } from '../../hooks/useI18n.js';
import { useAuth } from '../../context/AuthContext.jsx'; 

const ImageUploader = () => {
    const { t } = useI18n();
    const { token, isAuthenticated } = useAuth();
    
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState('');
    const [analysisResult, setAnalysisResult] = useState('');

    const API_URL = 'http://localhost:5000/api/analyze'; 

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
        setMessage(''); // Clear previous messages
        setAnalysisResult('');
    };

    const handleUpload = async () => {
        if (!file) {
            setMessage("Please choose a file first.");
            return;
        }
        if (!isAuthenticated) {
            setMessage("Please log in to upload and analyze images.");
            return;
        }

        setUploading(true);
        setMessage('');
        setAnalysisResult('');

        const formData = new FormData();
        formData.append('image', file); // 'image' should match the name expected by your backend

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    // Note: 'Content-Type': 'multipart/form-data' is usually set automatically 
                    // when using FormData, so we often omit it here.
                },
                body: formData,
            });

            const responseData = await response.json();

            if (!response.ok) {
                throw new Error(responseData.message || 'Server returned an error.');
            }

            // Mock Analysis Success
            setMessage(t('upload_success'));
            setAnalysisResult(responseData.analysis || "Mock analysis: The system detected a potential skin condition and recommends consulting a dermatologist.");
            
        } catch (error) {
            setMessage(`${t('upload_error')} ${error.message}`);
            setAnalysisResult('');
        } finally {
            setUploading(false);
            setFile(null); // Clear the file input after attempt
        }
    };

    const fileName = file ? file.name : t('no_file_chosen');
    
    return (
        <div style={containerStyle}>
            <h3>{t('image_uploader_title')}</h3>
            <div style={inputGroupStyle}>
                <label htmlFor="file-upload" style={chooseFileButtonStyle}>
                    {t('choose_file_button') || "Choose File"}
                </label>
                <input
                    id="file-upload"
                    type="file"
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                    accept="image/*"
                />
                <span style={{ margin: '0 15px', color: '#555' }}>{fileName}</span>
                
                <button
                    onClick={handleUpload}
                    disabled={uploading || !file || !isAuthenticated}
                    style={uploadButtonStyle}
                >
                    {uploading ? t('loading') : t('upload_button')}
                </button>
            </div>
            
            {message && <p style={message.startsWith(t('upload_error')) ? errorStyle : successStyle}>* {message}</p>}
            
            {analysisResult && (
                <div style={resultBoxStyle}>
                    <strong>{t('analysis_result')}</strong>
                    <p>{analysisResult}</p>
                </div>
            )}
        </div>
    );
};

export default ImageUploader;

// --- Inline Styles ---
const containerStyle = { padding: '10px' };
const inputGroupStyle = { display: 'flex', alignItems: 'center', marginBottom: '20px' };
const chooseFileButtonStyle = {
    padding: '8px 15px', border: '1px solid #ccc', borderRadius: '4px',
    cursor: 'pointer', backgroundColor: '#f9f9f9',
};
const uploadButtonStyle = {
    padding: '8px 20px', backgroundColor: '#4A148C', color: 'white',
    border: 'none', borderRadius: '4px', cursor: 'pointer', transition: '0.2s',
    marginLeft: 'auto', 
};
const successStyle = { color: 'green', marginTop: '10px' };
const errorStyle = { color: 'red', marginTop: '10px' };
const resultBoxStyle = { 
    border: '1px solid #ddd', padding: '15px', borderRadius: '6px', 
    backgroundColor: '#f5f5f5', marginTop: '15px' 
};