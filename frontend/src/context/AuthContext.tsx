import React, { createContext, useState, useEffect, useCallback } from 'react';
import type { User } from '../types';
import authService from '../services/auth.service';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  hasPermission: (permission: string) => boolean;
  hasRole: (role: string) => boolean;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  login: async () => {},
  logout: async () => {},
  hasPermission: () => false,
  hasRole: () => false,
});

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    const token = localStorage.getItem('scholargrid-token');
    if (!token) {
      setIsLoading(false);
      return;
    }

    try {
      const profile = await authService.getProfile();
      setUser(profile);
    } catch {
      localStorage.removeItem('scholargrid-token');
      localStorage.removeItem('scholargrid-refresh-token');
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const login = useCallback(async (email: string, password: string) => {
    const response = await authService.login(email, password);
    localStorage.setItem('scholargrid-token', response.access_token);
    localStorage.setItem('scholargrid-refresh-token', response.refresh_token);
    await fetchUser();
  }, [fetchUser]);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // Continue logout even if API call fails
    }
    localStorage.removeItem('scholargrid-token');
    localStorage.removeItem('scholargrid-refresh-token');
    setUser(null);
  }, []);

  const hasPermission = useCallback(
    (permission: string): boolean => {
      if (!user || !user.role) return false;
      return user.role.permissions.includes(permission);
    },
    [user]
  );

  const hasRole = useCallback(
    (role: string): boolean => {
      if (!user || !user.role) return false;
      return user.role.name === role;
    },
    [user]
  );

  const isAuthenticated = user !== null;

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated, isLoading, login, logout, hasPermission, hasRole }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
