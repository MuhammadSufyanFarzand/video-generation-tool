import React, { createContext, useContext, useEffect, useRef, useState } from 'react';

export interface AuthUser {
  uid: string;
  email: string;
  displayName: string | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  isLoadingAuth: boolean;
  isSubmittingAuth: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithEmail: (email: string, password: string) => Promise<AuthUser | null>;
  signUpWithEmail: (
    email: string,
    password: string,
    displayName?: string
  ) => Promise<AuthUser | null>;
  signOutUser: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState<boolean>(true);
  const [isSubmittingAuth, setIsSubmittingAuth] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  // Keep JWT strictly in React memory (never localStorage); HttpOnly cookie handles reload restore
  const accessTokenRef = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/auth/me', {
          credentials: 'include',
        });
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (!cancelled && data?.user?.uid) {
          setUser(data.user as AuthUser);
        }
      } catch {
        // Ignore network errors during initial session probe
      } finally {
        if (!cancelled) setIsLoadingAuth(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const signInWithEmail = async (
    email: string,
    password: string
  ): Promise<AuthUser | null> => {
    setAuthError(null);
    setIsSubmittingAuth(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Sign in failed.');
        return null;
      }
      accessTokenRef.current =
        typeof data.accessToken === 'string' ? data.accessToken : null;
      const loggedInUser = data.user as AuthUser;
      setUser(loggedInUser);
      return loggedInUser;
    } catch {
      setAuthError('Network error while signing in.');
      return null;
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const signUpWithEmail = async (
    email: string,
    password: string,
    displayName?: string
  ): Promise<AuthUser | null> => {
    setAuthError(null);
    setIsSubmittingAuth(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, displayName }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Could not create account.');
        return null;
      }
      accessTokenRef.current =
        typeof data.accessToken === 'string' ? data.accessToken : null;
      const createdUser = data.user as AuthUser;
      setUser(createdUser);
      return createdUser;
    } catch {
      setAuthError('Network error while creating account.');
      return null;
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const signOutUser = async () => {
    setAuthError(null);
    accessTokenRef.current = null;
    setUser(null);
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch {
      // Ignore logout network error
    }
  };

  const getIdToken = async (): Promise<string | null> => {
    return accessTokenRef.current;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoadingAuth,
        isSubmittingAuth,
        authError,
        clearAuthError: () => setAuthError(null),
        signInWithEmail,
        signUpWithEmail,
        signOutUser,
        getIdToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
