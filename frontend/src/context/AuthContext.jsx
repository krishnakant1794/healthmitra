import React, { createContext, useState, useContext } from 'react';

// 1. Create Context
export const AuthContext = createContext();

// Base URL for the backend API
const API_URL = 'http://localhost:5000/api/auth';

// 2. Auth Provider Component
export const AuthProvider = ({ children }) => {
  // Try to get token and user from localStorage on load
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Helper function to handle API calls (Login/Register)
  const authFetch = async (endpoint, data) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_URL}/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(responseData.message || 'Authentication failed');
      }

      // Successful login/register
      const { token, email, _id } = responseData;
      
      const userData = { id: _id, email };
      
      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('token', token);

      setUser(userData);
      setToken(token);
      setLoading(false);
      return { success: true };

    } catch (err) {
      setError(err.message);
      setLoading(false);
      return { success: false, error: err.message };
    }
  };

  // Login function
  const login = async (email, password) => {
    return authFetch('login', { email, password });
  };

  // Register function
  const register = async (email, password) => {
    return authFetch('register', { email, password });
  };

  // Logout function
  const logout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
    setToken(null);
  };

  const contextValue = {
    user,
    token,
    loading,
    error,
    login,
    register,
    logout,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

// 3. Custom hook to use Auth Context easily
export const useAuth = () => useContext(AuthContext);