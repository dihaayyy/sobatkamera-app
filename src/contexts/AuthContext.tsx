'use client';

import { createContext, useCallback, useContext, useState, useEffect, ReactNode } from 'react';
import { authService, type User, type ApiResponse } from '@/services/auth.service';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<ApiResponse>;
  verifyOtp: (email: string, otp: string) => Promise<ApiResponse>;
  requestOtp: (email: string) => Promise<ApiResponse>;
  logout: () => Promise<void>;
  updateSession: (changes: { user?: Partial<User>; token?: string }) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing session on mount
    const checkAuthStatus = () => {
      try {
        const savedToken = authService.getCookie('auth_token');
        const savedUser = authService.getCookie('user_data');

        if (savedToken && savedUser && authService.isTokenValid(savedToken)) {
          setToken(savedToken);
          setUser(JSON.parse(decodeURIComponent(savedUser)));
        } else {
          // Clean up invalid data
          authService.removeCookie('auth_token');
          authService.removeCookie('user_data');
        }
      } catch (error) {
        console.error('Error checking auth status:', error);
        // Clean up on error
        authService.removeCookie('auth_token');
        authService.removeCookie('user_data');
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthStatus();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const response = await authService.login({ email, password });
      
      if (response.status && response.data) {
        const { user: userData, token: userToken } = response.data;
        
        // Set state
        setUser(userData);
        setToken(userToken);
        
        // Save to cookies
        authService.setCookie('auth_token', userToken, 7); // 7 days
        authService.setCookie('user_data', encodeURIComponent(JSON.stringify(userData)), 7);
      } else {
        throw new Error(response.message || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      throw new Error(error instanceof Error ? error.message : 'Login failed');
    }
  };

  const register = async (name: string, email: string, password: string) => {
    try {
      const response = await authService.register({ name, email, password });
      
      if (!response.status) {
        throw new Error(response.message || 'Registration failed');
      }
      
      // Registration successful, OTP sent
      return response;
    } catch (error) {
      console.error('Registration error:', error);
      throw new Error(error instanceof Error ? error.message : 'Registration failed');
    }
  };

  const verifyOtp = async (email: string, otp: string) => {
    try {
      const response = await authService.verifyOtp({ email, otp });
      
      if (!response.status) {
        throw new Error(response.message || 'OTP verification failed');
      }
      
      return response;
    } catch (error) {
      console.error('OTP verification error:', error);
      throw new Error(error instanceof Error ? error.message : 'OTP verification failed');
    }
  };

  const requestOtp = async (email: string) => {
    try {
      const response = await authService.requestOtp({ email });
      
      if (!response.status) {
        throw new Error(response.message || 'Failed to send OTP');
      }
      
      return response;
    } catch (error) {
      console.error('Request OTP error:', error);
      throw new Error(error instanceof Error ? error.message : 'Failed to send OTP');
    }
  };

  // Di-memo supaya aman dipakai sebagai dependency hook lain (mis. polling navbar)
  const logout = useCallback(async () => {
    if (token) {
      await authService.logout(token).catch(() => undefined);
    }

    setToken(null);
    setUser(null);

    // Remove cookies
    authService.removeCookie('auth_token');
    authService.removeCookie('user_data');

    // Redirect to login
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = '/login';
  }, [token]);

  const updateSession = useCallback(
    (changes: { user?: Partial<User>; token?: string }) => {
      if (changes.token) {
        setToken(changes.token);
        authService.setCookie('auth_token', changes.token, 7);
      }
      if (changes.user) {
        setUser((previous) => {
          if (!previous) return previous;
          const next = { ...previous, ...changes.user };
          authService.setCookie('user_data', encodeURIComponent(JSON.stringify(next)), 7);
          return next;
        });
      }
    },
    []
  );

  const value = {
    user,
    token,
    isAuthenticated: !!token && !!user,
    isLoading,
    login,
    register,
    verifyOtp,
    requestOtp,
    logout,
    updateSession,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}