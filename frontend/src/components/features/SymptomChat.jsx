// src/features/SymptomChat.jsx (Updated for interaction)

import React, { useState, useEffect } from 'react';
import { useI18n } from '../../hooks/useI18n.js';
import { useAuth } from '../../context/AuthContext.jsx'; // 👈 Import Auth Context

const SymptomChat = () => {
    const { t } = useI18n();
    const { token, isAuthenticated } = useAuth();
    
    // Chat state: { sender: 'user'/'ai', message: '...' }
    const [messages, setMessages] = useState([
        { sender: 'ai', message: "Hello! How can I help you analyze your symptoms today?" }
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [error, setError] = useState(null);

    // ⚠️ API Endpoint check karein: Yeh /api/chat hona chahiye
    const API_URL = 'http://localhost:5000/api/chat'; 

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || isTyping) return;
        if (!isAuthenticated) {
            alert("Please log in to use the symptom chat.");
            return;
        }

        const userMessage = input.trim();
        setMessages(prev => [...prev, { sender: 'user', message: userMessage }]);
        setInput('');
        setIsTyping(true);
        setError(null);

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`, // Token is required
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ message: userMessage }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to get AI response.');
            }

            const aiResponse = await response.json();
            
            // Assuming the backend returns { reply: "..." }
            setMessages(prev => [...prev, { sender: 'ai', message: aiResponse.reply || "I received your message but couldn't process it." }]);

        } catch (err) {
            setError("Chat error: " + err.message);
            setMessages(prev => [...prev, { sender: 'ai', message: "Sorry, I ran into an error. Please try again." }]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <div style={cardStyle}>
            <h3>{t('symptom_chat_title')}</h3>
            <div style={chatBoxStyle}>
                <div style={messageContainerStyle}>
                    {messages.map((msg, index) => (
                        <div key={index} style={messageStyle(msg.sender)}>
                            {msg.message}
                        </div>
                    ))}
                    {isTyping && <div style={typingIndicatorStyle}>AI is thinking...</div>}
                    {error && <p style={{ color: 'red' }}>{error}</p>}
                </div>
                
                <form onSubmit={handleSend} style={inputFormStyle}>
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Type your symptoms here..."
                        disabled={isTyping || !isAuthenticated}
                        style={inputFieldStyle}
                    />
                    <button type="submit" disabled={isTyping || !isAuthenticated} style={sendButtonStyle}>
                        Send
                    </button>
                </form>
            </div>
        </div>
    );
};

export default SymptomChat;

// --- Chat Specific Styles ---

const cardStyle = { 
    height: '100%', 
    display: 'flex', 
    flexDirection: 'column' 
};
const chatBoxStyle = {
    flexGrow: 1, 
    display: 'flex', 
    flexDirection: 'column', 
    justifyContent: 'space-between', 
    overflow: 'hidden',
};
const messageContainerStyle = {
    flexGrow: 1, 
    overflowY: 'auto', 
    padding: '10px', 
    maxHeight: '250px', 
    border: '1px solid #eee', 
    marginBottom: '10px', 
    borderRadius: '5px' 
};
const messageStyle = (sender) => ({
    padding: '8px 12px',
    borderRadius: '15px',
    marginBottom: '8px',
    maxWidth: '80%',
    wordWrap: 'break-word',
    alignSelf: sender === 'user' ? 'flex-end' : 'flex-start',
    backgroundColor: sender === 'user' ? '#4A148C' : '#E0E0E0',
    color: sender === 'user' ? 'white' : 'black',
    marginLeft: sender === 'user' ? 'auto' : '0',
    marginRight: sender === 'user' ? '0' : 'auto',
});
const typingIndicatorStyle = {
    fontStyle: 'italic', color: '#888', padding: '5px 0'
};
const inputFormStyle = {
    display: 'flex',
};
const inputFieldStyle = {
    flexGrow: 1, 
    padding: '10px', 
    borderRadius: '5px 0 0 5px', 
    border: '1px solid #ccc', 
    borderRight: 'none'
};
const sendButtonStyle = {
    padding: '10px 15px', 
    backgroundColor: '#00C853', 
    color: 'white', 
    border: 'none', 
    borderRadius: '0 5px 5px 0', 
    cursor: 'pointer'
};