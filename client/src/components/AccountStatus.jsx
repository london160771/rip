import { useAuth } from "../auth/authContext.js";
import { FREE_PACKS_PER_DAY } from "../config.js";
import { formatUsd } from "../format.js";
import { SignInButton } from "./SignInButton.jsx";

export function AccountStatus() {
  const { wallet, user, error } = useAuth();
  if (error) {
    return (
      <p className="notice notice--error" role="alert">
        {error.message} {error.nextAction}
      </p>
    );
  }
  if (!wallet) return <p className="notice">Connect Solflare or Phantom to get {FREE_PACKS_PER_DAY} free packs a day.</p>;
  if (!user) {
    return (
      <div className="notice notice--action">
        <p>Sign in with your wallet. It's free and sends no transaction.</p>
        <SignInButton />
      </div>
    );
  }
  return (
    <dl className="account-stats">
      <div>
        <dt>Free packs today</dt>
        <dd>{user.packsLeftToday} left</dd>
      </div>
      <div>
        <dt>Practice balance</dt>
        <dd>{formatUsd(user.practiceBalanceMicro)}</dd>
      </div>
    </dl>
  );
}
