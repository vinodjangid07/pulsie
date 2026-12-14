"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { User } from "firebase/auth";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  ensureAuth: () => void;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string) => Promise<void>;
  signOutUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const startedRef = useRef(false);
  const mountedRef = useRef(true);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  const ensureAuth = useCallback(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    void (async () => {
      const [{ getRedirectResult, onAuthStateChanged }, { getFirebaseAuth }] =
        await Promise.all([
          import("firebase/auth"),
          import("@/lib/firebase/client"),
        ]);
      if (!mountedRef.current) return;
      const auth = getFirebaseAuth();
      void getRedirectResult(auth).catch(() => undefined);
      unsubscribeRef.current = onAuthStateChanged(auth, (nextUser) => {
        if (!mountedRef.current) return;
        setUser(nextUser);
        setLoading(false);
      });
    })();
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    if (typeof window !== "undefined" && !window.location.pathname.startsWith("/t/")) {
      ensureAuth();
    }
    return () => {
      mountedRef.current = false;
      unsubscribeRef.current?.();
      unsubscribeRef.current = null;
      startedRef.current = false;
    };
  }, [ensureAuth]);

  const signInWithGoogle = useCallback(async () => {
    const [
      { signInWithPopup, signInWithRedirect },
      { getFirebaseAuth, googleProvider },
    ] = await Promise.all([
      import("firebase/auth"),
      import("@/lib/firebase/client"),
    ]);

    const auth = getFirebaseAuth();
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code: unknown }).code)
          : "";
      if (
        code === "auth/popup-blocked" ||
        code === "auth/operation-not-supported-in-this-environment"
      ) {
        await signInWithRedirect(auth, googleProvider);
        return;
      }
      throw err;
    }
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    const [{ signInWithEmailAndPassword }, { getFirebaseAuth }] =
      await Promise.all([
        import("firebase/auth"),
        import("@/lib/firebase/client"),
      ]);
    await signInWithEmailAndPassword(getFirebaseAuth(), email, password);
  }, []);

  const signUpWithEmail = useCallback(async (email: string, password: string) => {
    const [{ createUserWithEmailAndPassword }, { getFirebaseAuth }] =
      await Promise.all([
        import("firebase/auth"),
        import("@/lib/firebase/client"),
      ]);
    await createUserWithEmailAndPassword(getFirebaseAuth(), email, password);
  }, []);

  const signOutUser = useCallback(async () => {
    const [{ signOut }, { getFirebaseAuth }] = await Promise.all([
      import("firebase/auth"),
      import("@/lib/firebase/client"),
    ]);
    await signOut(getFirebaseAuth());
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        ensureAuth,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        signOutUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }
  useEffect(() => {
    ctx.ensureAuth();
  }, [ctx]);
  return ctx;
}
