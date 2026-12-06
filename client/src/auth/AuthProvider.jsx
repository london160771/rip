import { useWallet } from "@solana/wallet-adapter-react";
import bs58 from "bs58";
import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../api/apiClient.js";
import { AuthContext } from "./authContext.js";
import { readStoredSession, storeSession } from "./sessionStorage.js";

const SIGN_IN_CANCELLED = { code: "auth_failed", message: "Sign-in was cancelled.", retryable: true, nextAction: "Sign in again." };

export function AuthProvider({ children }) {
  const { publicKey, signMessage } = useWallet();
  const wallet = publicKey?.toBase58() ?? null;
  const [session, setSession] = useState(readStoredSession);
  const [user, setUser] = useState(null);
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState(null);

  const token = session && session.wallet === wallet ? session.token : null;
  const currentUser = token && user?.wallet === wallet ? user : null;

  const replaceSession = useCallback((next) => {
    storeSession(next);
    setSession(next);
  }, []);

  const [refreshCount, setRefreshCount] = useState(0);
  const refreshUser = useCallback(() => setRefreshCount((count) => count + 1), []);

  useEffect(() => {
    if (!token) return undefined;
    let active = true;
    apiRequest("/v1/me", { token })
      .then((me) => active && setUser(me))
      .catch((failure) => {
        if (!active) return;
        if (failure.code === "auth_required") replaceSession(null);
        setError(failure);
      });
    return () => {
      active = false;
    };
  }, [token, replaceSession, refreshCount]);

  const signIn = useCallback(async () => {
    if (!wallet || !signMessage) return;
    setSigningIn(true);
    setError(null);
    try {
      const { nonce, message } = await apiRequest("/v1/auth/nonce", { method: "POST", body: { wallet } });
      let signatureBytes;
      try {
        signatureBytes = await signMessage(new TextEncoder().encode(message));
      } catch {
        throw SIGN_IN_CANCELLED;
      }
      const result = await apiRequest("/v1/auth/verify", {
        method: "POST",
        body: { wallet, nonce, signature: bs58.encode(signatureBytes) },
      });
      replaceSession({ wallet, token: result.token });
      setUser(result.user);
    } catch (failure) {
      setError(failure);
    } finally {
      setSigningIn(false);
    }
  }, [wallet, signMessage, replaceSession]);

  const markGuideDone = useCallback(async () => {
    if (!token) return;
    await apiRequest("/v1/me/guide-done", { method: "POST", token }).catch(setError);
    setUser((previous) => (previous ? { ...previous, guideDone: true } : previous));
  }, [token]);

  const value = useMemo(
    () => ({ wallet, token, user: currentUser, signingIn, error, signIn, markGuideDone, refreshUser, canSign: Boolean(signMessage) }),
    [wallet, token, currentUser, signingIn, error, signIn, markGuideDone, refreshUser, signMessage],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
