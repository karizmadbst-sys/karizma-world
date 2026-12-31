import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import { checkAdminDocument } from '../lib/projectsApi';

// Matches the verified bootstrap owner configured in firestore.rules.
// Note: Frontend checks only control UI display. Real authorization is ALWAYS
// enforced server-side by firestore.rules (via /admins/{uid} and verified owner email).
const BOOTSTRAP_ADMIN_EMAIL = 'faridamzil48@gmail.com';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adminChecking: boolean;
  authErrorCode: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  verifyAdminAccess: () => Promise<boolean>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(!auth);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [adminChecking, setAdminChecking] = useState<boolean>(false);
  const [authErrorCode, setAuthErrorCode] = useState<string | null>(null);

  const checkPrivileges = useCallback(async (currentUser: User | null): Promise<boolean> => {
    if (!currentUser) {
      setIsAdmin(false);
      return false;
    }

    setAdminChecking(true);
    try {
      const emailMatch =
        currentUser.emailVerified &&
        currentUser.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();
      if (emailMatch) {
        setIsAdmin(true);
        return true;
      }

      const hasAdminDoc = await checkAdminDocument(currentUser.uid);
      const allowed = Boolean(currentUser.emailVerified && hasAdminDoc);
      setIsAdmin(allowed);
      return allowed;
    } finally {
      setAdminChecking(false);
    }
  }, []);

  useEffect(() => {
    if (!auth) {
      setAuthReady(true);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      await checkPrivileges(nextUser);
      setAuthReady(true);
    });

    return unsubscribe;
  }, [checkPrivileges]);

  const signInWithGoogle = useCallback(async () => {
    if (!auth) {
      setAuthErrorCode('auth/not-configured');
      return;
    }
    setAuthErrorCode(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : 'auth/unknown';
      setAuthErrorCode(code);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    if (!auth) return;
    setAuthErrorCode(null);
    await signOut(auth);
    setIsAdmin(false);
  }, []);

  const verifyAdminAccess = useCallback(async () => {
    return checkPrivileges(auth?.currentUser ?? user);
  }, [checkPrivileges, user]);

  const clearAuthError = useCallback(() => setAuthErrorCode(null), []);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        adminChecking,
        authErrorCode,
        signInWithGoogle,
        signOutUser,
        verifyAdminAccess,
        clearAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
