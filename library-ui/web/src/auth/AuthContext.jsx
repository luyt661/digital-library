import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { getAccessToken, getStoredUser, getRole, saveAuth as storageSave, clearAuth } from './authStorage';
import { trackUserActivity } from '@/api/homeApi';
import { normalizeRole } from './authConstants';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [role, setRole] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    const token = getAccessToken();
    const storedUser = getStoredUser();
    const storedRole = getRole();
    if (token && storedUser) {
      setAccessToken(token);
      setUser(storedUser);
      setRole(storedRole);
      
      // Track activity if member
      if (storedRole === 'MEMBER') {
          trackUserActivity().catch(e => console.error('Failed to track activity:', e));
      }
    }
    setIsInitializing(false);
  }, []);

  const login = useCallback((authResponse) => {
    const normalizedRole = normalizeRole(authResponse.role ?? authResponse.user?.role);
    const normalizedResponse = {
      ...authResponse,
      role: normalizedRole,
      user: { ...authResponse.user, role: normalizedRole },
    };
    storageSave(normalizedResponse);
    setAccessToken(authResponse.token || authResponse.accessToken);
    setUser(normalizedResponse.user);
    setRole(normalizedRole);
    
    // Track activity if member
    if (normalizedRole === 'MEMBER') {
        trackUserActivity().catch(e => console.error('Failed to track activity:', e));
    }
  }, []);

  const logout = useCallback(() => {
    clearAuth();
    setAccessToken(null);
    setUser(null);
    setRole(null);
  }, []);

  const updateUser = useCallback((profile) => {
    setUser((currentUser) => {
      const nextRole = normalizeRole(profile.role ?? role);
      const nextUser = { ...currentUser, ...profile, role: nextRole };
      storageSave({
        accessToken,
        role: nextRole,
        user: nextUser,
      });
      return nextUser;
    });
    if (profile.role) {
      setRole(normalizeRole(profile.role));
    }
  }, [accessToken, role]);

  const isAuthenticated = !!accessToken;

  return (
    <AuthContext.Provider value={{ user, role, accessToken, isAuthenticated, isInitializing, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
