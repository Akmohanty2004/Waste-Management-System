import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const TOKEN_KEY = 'token';
const USER_KEY = 'user';

const getTabSession = () => ({
  token: sessionStorage.getItem(TOKEN_KEY),
  user: sessionStorage.getItem(USER_KEY),
});

const saveTabSession = (token, userData) => {
  if (token) sessionStorage.setItem(TOKEN_KEY, token);
  if (userData) sessionStorage.setItem(USER_KEY, JSON.stringify(userData));
};

const clearTabSession = () => {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
};

export const AuthProvider = ({ children }) => {
  const initialSession = getTabSession();
  const hasStoredSession = Boolean(initialSession.token && initialSession.user);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(hasStoredSession);
  const [justLoggedOut, setJustLoggedOut] = useState(false);
  const [error, setError] = useState(null);

  // Set axios defaults once for this tab
  const apiBaseUrl =
    process.env.REACT_APP_API_URL ||
    (process.env.NODE_ENV === 'production' ? '/api' : 'http://localhost:5000/api');
  axios.defaults.baseURL = apiBaseUrl;
  axios.defaults.timeout = 30000;
  axios.defaults.withCredentials = true;
  axios.defaults.headers.common['Content-Type'] = 'application/json';
  axios.defaults.headers.common['Accept'] = 'application/json';

  // Register interceptors once per mount and read token strictly from this tab's sessionStorage
  useEffect(() => {
    const reqInterceptor = axios.interceptors.request.use(
      (config) => {
        const { token } = getTabSession();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        } else {
          delete config.headers.Authorization;
        }
        return config;
      },
      (err) => Promise.reject(err)
    );

    const resInterceptor = axios.interceptors.response.use(
      (response) => response,
      (err) => {
        if (err.response?.status === 401) {
          clearTabSession();
          delete axios.defaults.headers.common['Authorization'];
          setUser(null);

          if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
            window.location.href = '/login';
          }
        }
        return Promise.reject(err);
      }
    );

    return () => {
      axios.interceptors.request.eject(reqInterceptor);
      axios.interceptors.response.eject(resInterceptor);
    };
  }, []);

  // Load current tab's user session on mount/refresh
  useEffect(() => {
    const loadUser = async () => {
      const { token, user: userData } = getTabSession();

      if (token && userData) {
        try {
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          const response = await axios.get('/auth/me');

          if (response.data.success) {
            setUser(response.data.data);
            saveTabSession(null, response.data.data);
          } else {
            clearTabSession();
            delete axios.defaults.headers.common['Authorization'];
          }
        } catch (err) {
          console.error('Error loading user:', err);
          clearTabSession();
          delete axios.defaults.headers.common['Authorization'];
        }
      }
      setLoading(false);
    };

    loadUser();
  }, []);

  // ============================================
  // VALIDATION FUNCTIONS
  // ============================================
  const validateEmail = (email) => {
    const emailRegex = /^[\w.+%-]+@[\w.-]+\.[A-Za-z]{2,}$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password) => {
    return password.length >= 6;
  };

  const validateName = (name) => {
    return name && name.trim().length >= 2 && name.trim().length <= 50;
  };

  const validatePhoneNumber = (phone) => {
    if (!phone) return true;
    const phoneRegex = /^[0-9]{10}$/;
    return phoneRegex.test(phone);
  };

  // ============================================
  // LOGIN FUNCTION
  // ============================================
  const login = async (email, password, role) => {
    // Client-side validation
    if (!email || !password) {
      setError('Please provide email and password');
      return { success: false, message: 'Please provide email and password' };
    }
    
    if (!validateEmail(email)) {
      setError('Please provide a valid email address');
      return { success: false, message: 'Please provide a valid email address' };
    }
    
    try {
      console.log('Logging in...');
      const response = await axios.post('/auth/login', {
        email: email.toLowerCase().trim(),
        password,
        role
      });
      
      if (response.data.success) {
        const { token, ...userData } = response.data.data;
        
        // Store token and user data isolated to this browser tab
        saveTabSession(token, userData);
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        setUser(userData);
        setJustLoggedOut(false);
        setError(null);
        
        console.log('Login successful for:', userData.email);
        return { success: true, user: userData };
      }
    } catch (error) {
      console.error('Login error:', error);
      const errorMessage = error.response?.data?.reason || 
                          error.response?.data?.message || 
                          'Login failed. Please try again.';
      setError(errorMessage);
      return { 
        success: false, 
        message: errorMessage 
      };
    }
  };

  // ============================================
  // REGISTER FUNCTION
  // ============================================
  const register = async (name, email, password, role, phoneNumber = '', address = '') => {
    // Client-side validation
    if (!validateName(name)) {
      setError('Name must be between 2 and 50 characters');
      return { success: false, message: 'Name must be between 2 and 50 characters' };
    }
    
    if (!validateEmail(email)) {
      setError('Please provide a valid email address');
      return { success: false, message: 'Please provide a valid email address' };
    }
    
    if (!validatePassword(password)) {
      setError('Password must be at least 6 characters long');
      return { success: false, message: 'Password must be at least 6 characters long' };
    }
    
    if (phoneNumber && !validatePhoneNumber(phoneNumber)) {
      setError('Please provide a valid 10-digit phone number');
      return { success: false, message: 'Please provide a valid 10-digit phone number' };
    }
    
    try {
      console.log('Registering new user...');
      const response = await axios.post('/auth/register', {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password,
        role,
        phoneNumber,
        address: address.trim()
      });
      
      if (response.data.success) {
        const { token, ...userData } = response.data.data;
        
        // Store token and user data isolated to this browser tab
        saveTabSession(token, userData);
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        setUser(userData);
        setJustLoggedOut(false);
        setError(null);
        
        console.log('Registration successful for:', userData.email);
        return { success: true, user: userData };
      }
    } catch (error) {
      console.error('Registration error:', error);
      const errorMessage = error.response?.data?.reason || 
                          error.response?.data?.message || 
                          'Registration failed. Please try again.';
      setError(errorMessage);
      return { success: false, message: errorMessage };
    }
  };

  // ============================================
  // LOGOUT FUNCTION
  // ============================================
  const logout = async () => {
    // Clear auth state immediately for this tab only
    clearTabSession();
    delete axios.defaults.headers.common['Authorization'];
    setJustLoggedOut(true);
    setUser(null);
    setError(null);

    try {
      await axios.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // ============================================
  // UPDATE USER PROFILE
  // ============================================
  const updateProfile = async (profileData) => {
    try {
      const response = await axios.put('/auth/update-profile', profileData);
      
      if (response.data.success) {
        // Update user in state and this tab's sessionStorage
        const updatedUser = { ...user, ...response.data.data };
        setUser(updatedUser);
        saveTabSession(null, updatedUser);
        
        return { success: true, message: response.data.message };
      }
    } catch (error) {
      console.error('Profile update error:', error);
      const errorMessage = error.response?.data?.message || 'Failed to update profile';
      return { success: false, message: errorMessage };
    }
  };

  // ============================================
  // CHANGE PASSWORD
  // ============================================
  const changePassword = async (currentPassword, newPassword) => {
    if (!validatePassword(newPassword)) {
      return { success: false, message: 'New password must be at least 6 characters long' };
    }
    
    try {
      const response = await axios.post('/auth/change-password', {
        currentPassword,
        newPassword
      });
      
      if (response.data.success) {
        return { success: true, message: response.data.message };
      }
    } catch (error) {
      console.error('Password change error:', error);
      const errorMessage = error.response?.data?.message || 'Failed to change password';
      return { success: false, message: errorMessage };
    }
  };

  // ============================================
  // REFRESH USER DATA
  // ============================================
  const refreshUserData = async () => {
    try {
      const response = await axios.get('/auth/me');
      if (response.data.success) {
        const updatedUser = { ...user, ...response.data.data };
        setUser(updatedUser);
        saveTabSession(null, updatedUser);
        return { success: true, user: updatedUser };
      }
    } catch (error) {
      console.error('Refresh user data error:', error);
      return { success: false };
    }
  };

  // ============================================
  // CLEAR ERROR
  // ============================================
  const clearError = () => {
    setError(null);
  };

  const clearJustLoggedOut = useCallback(() => {
    setJustLoggedOut(false);
  }, []);

  // ============================================
  // CONTEXT VALUE
  // ============================================
  const value = {
    user,
    setUser,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    refreshUserData,
    clearError,
    clearJustLoggedOut,
    justLoggedOut,
    error,
    loading,
    isAuthenticated: !!user,
    userRole: user?.role || null,
    userName: user?.name || '',
    userEmail: user?.email || '',
    walletBalance: user?.walletBalance || 0,
    userPoints: user?.points || 0
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;