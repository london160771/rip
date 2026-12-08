import { useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/apiClient.js";
import { useAuth } from "../auth/authContext.js";
import { ErrorNotice } from "../components/ErrorNotice.jsx";
import { useSignedSend } from "../wallet/useRealBet.js";
import { CollectionCard } from "./CollectionCard.jsx";
import { CollectionSummary } from "./CollectionSummary.jsx";
import { useCollection } from "./useCollection.js";

export function CollectionPage() {
  const { token, refreshUser } = useAuth();
  const { data, error, refresh } = useCollection(token);
  const send = useSignedSend(token);
  const [busyKey, setBusyKey] = useState(null);
  const [cardErrors, setCardErrors] = useState({});
  const [signatures, setSignatures] = useState({});

  async function act(key, work) {
    setBusyKey(key);
    setCardErrors((previous) => ({ ...previous, [key]: null }));
    try {
      const signature = await work();
      if (signature) setSignatures((previous) => ({ ...previous, [key]: signature }));
      refresh();
      refreshUser();
    } catch (failure) {
      setCardErrors((previous) => ({ ...previous, [key]: failure }));
    } finally {
      setBusyKey(null);
    }
  }

  const realAction = (pubkey, kind) => () =>
    act(pubkey, async () => send(await apiRequest(`/v1/positions/${pubkey}/${kind}`, { method: "POST", token })));

  if (!token) {
    return (
      <main className="page">
        <h1>Collection</h1>
        <p className="notice">Connect your wallet and sign in to see your cards.</p>
      </main>
    );
  }

  const real = data?.real ?? [];
  const practice = data?.practice ?? [];

  return (
    <main className="page">
      <h1>Collection</h1>
      <p className="page-lede">Every card you kept. Values refresh every 15 seconds.</p>
      {data && <CollectionSummary real={real} practice={practice} />}
      <ErrorNotice error={error} />
      {!data && !error && <p className="notice">Loading your cards…</p>}
      {data && real.length === 0 && practice.length === 0 && (
        <p className="notice">
          No cards yet. <Link to="/">Open a pack</Link> and keep a card.
        </p>
      )}
      {real.length > 0 && (
        <section>
          <h2 className="section-title">Real cards</h2>
          <ul className="positions">
            {real.map((item) => (
              <CollectionCard
                key={item.pubkey}
                item={item}
                practice={false}
                busy={busyKey === item.pubkey}
                error={cardErrors[item.pubkey]}
                lastSignature={signatures[item.pubkey]}
                onCashOut={realAction(item.pubkey, "cashout")}
                onClaim={realAction(item.pubkey, "claim")}
              />
            ))}
          </ul>
        </section>
      )}
      {practice.length > 0 && (
        <section>
          <h2 className="section-title">Practice cards</h2>
          <ul className="positions">
            {practice.map((item) => (
              <CollectionCard
                key={item.id}
                item={item}
                practice
                busy={busyKey === item.id}
                error={cardErrors[item.id]}
                onCashOut={() => act(item.id, () => apiRequest(`/v1/practice/bets/${item.id}/cashout`, { method: "POST", token }))}
              />
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
