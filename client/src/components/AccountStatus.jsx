import { useAuth } from "../auth/authContext.js";
import { formatUsd } from "../format.js";

export function AccountStatus() {
  const { wallet, user, error } = useAuth();
  if (error) {
    return (
      <p className="notice notice--error" role="alert">
        {error.message} {error.nextAction}
      </p>
    );
  }
  if (!wallet) return <p className="notice">Connect Solflare or Phantom to get 3 free packs a day.</p>;
  if (!user) return <p className="notice">Sign in with your wallet. It's free and sends no transaction.</p>;
  return (
    <p className="notice notice--ok">
      Signed in. <strong>{user.packsLeftToday} free packs</strong> left today · practice balance{" "}
      {formatUsd(user.practiceBalanceMicro)}
    </p>
  );
}
