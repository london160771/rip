import { useAuth } from "../auth/authContext.js";
import { formatUsd } from "../format.js";

function liveValue(items) {
  const live = items.filter((item) => item.state === "live");
  if (live.some((item) => item.valueMicro === null || item.valueMicro === undefined)) return "—";
  return formatUsd(live.reduce((sum, item) => sum + item.valueMicro, 0));
}

export function CollectionSummary({ real, practice }) {
  const { user } = useAuth();
  const stats = [
    ["Real cards live", String(real.filter((item) => item.state === "live").length)],
    ["Real value now", liveValue(real)],
    ["Practice value now", liveValue(practice)],
    ["Practice balance", user ? formatUsd(user.practiceBalanceMicro) : "—"],
  ];
  return (
    <dl className="summary-stats">
      {stats.map(([label, value]) => (
        <div key={label} className="stat">
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
