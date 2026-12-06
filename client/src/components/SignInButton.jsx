import { useAuth } from "../auth/authContext.js";

export function SignInButton() {
  const { wallet, token, signIn, signingIn, canSign } = useAuth();
  if (!wallet || token) return null;
  return (
    <button type="button" className="button button--small" onClick={signIn} disabled={signingIn || !canSign}>
      {signingIn ? "Check your wallet…" : "Sign in (free)"}
    </button>
  );
}
