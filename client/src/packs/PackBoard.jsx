import { useState } from "react";
import { PackCard } from "./PackCard.jsx";

const REAL_CARD_STATE = { filled: "live", failed: "bet_failed", unknown: "bet_pending" };

function keptState(bet) {
  return bet.real ? REAL_CARD_STATE[bet.status] : "kept_practice";
}

function withCard(view, index, card) {
  const cards = view.pack.cards.map((current, position) => (position === index ? card : current));
  return { ...view, pack: { ...view.pack, cards } };
}

function withBet(view, index, bet) {
  return { ...view, bets: { ...view.bets, [index]: bet } };
}

export function PackBoard({ view, onChange, practice, keepDisabledReason, actions }) {
  const [busyIndex, setBusyIndex] = useState(null);
  const [progress, setProgress] = useState(null);
  const [errors, setErrors] = useState({});

  async function run(index, work) {
    setBusyIndex(index);
    setErrors((previous) => ({ ...previous, [index]: null }));
    try {
      onChange(await work());
    } catch (error) {
      setErrors((previous) => ({ ...previous, [index]: error }));
    } finally {
      setBusyIndex(null);
      setProgress(null);
    }
  }

  return (
    <ol className="pack-grid">
      {view.pack.cards.map((card, index) => (
        <PackCard
          key={card.marketId}
          card={card}
          index={index}
          practice={practice}
          bet={view.bets?.[index]}
          busy={busyIndex === index}
          progress={busyIndex === index ? progress : null}
          error={errors[index]}
          keepDisabledReason={keepDisabledReason}
          onKeep={({ side, amountMicro }) =>
            run(index, async () => {
              const bet = await actions.keep(index, side, amountMicro, setProgress);
              return withBet(withCard(view, index, { ...card, state: keptState(bet) }), index, bet);
            })
          }
          onBurn={() => run(index, async () => withCard(view, index, await actions.burn(index)))}
          onCashOut={actions.cashOut && (() => run(index, async () => withBet(view, index, await actions.cashOut(view.bets[index]))))}
        />
      ))}
    </ol>
  );
}
