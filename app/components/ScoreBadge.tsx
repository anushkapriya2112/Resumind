
const ScoreBadge = ({ score }: { score: number }) => {
  const badgeStyle =
    score > 70
      ? "border-emerald-100 bg-emerald-50 text-emerald-700"
      : score > 49
        ? "border-amber-100 bg-amber-50 text-amber-700"
        : "border-rose-100 bg-rose-50 text-rose-700";

  const label =
    score > 70 ? "Strong" : score > 49 ? "Good Start" : "Needs Work";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${badgeStyle}`}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
};

export default ScoreBadge;
