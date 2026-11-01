
type ATSSuggestion = {
  type: "good" | "improve";
  tip: string;
};

type ATSProps = {
  score: number;
  suggestions: ATSSuggestion[];
};

export default function ATS({ score, suggestions }: ATSProps) {
  const safeScore = Math.min(100, Math.max(0, score));

  const scoreColor =
    safeScore > 70
      ? "text-emerald-600"
      : safeScore > 49
        ? "text-amber-600"
        : "text-rose-600";

  const scoreBarColor =
    safeScore > 70
      ? "bg-emerald-500"
      : safeScore > 49
        ? "bg-amber-500"
        : "bg-rose-500";

  return (
    <section className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-violet-600">
            Applicant tracking system
          </p>

          <h2 className="mt-1 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
            ATS Compatibility
          </h2>

          <p className="mt-1 text-sm leading-relaxed text-slate-500">
            How well your resume works with automated screening systems.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3">
          <div>
            <p className="text-xs font-medium text-slate-500">
              ATS Score
            </p>

            <p className={`text-2xl font-extrabold tabular-nums ${scoreColor}`}>
              {safeScore}
              <span className="ml-1 text-sm font-semibold text-slate-400">
                /100
              </span>
            </p>
          </div>

          <div className="flex size-10 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-5"
              aria-hidden="true"
            >
              <path d="M8 3h8l4 4v14H4V3h4Z" />
              <path d="M8 3v5h8V3" />
              <path d="M8 13h8M8 17h5" />
            </svg>
          </div>
        </div>
      </div>

      {/* Score progress */}
      <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
        <div className="mb-2 flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-slate-600">
            Compatibility
          </span>

          <span className={`text-xs font-bold ${scoreColor}`}>
            {safeScore}%
          </span>
        </div>

        <div
          className="h-2 w-full overflow-hidden rounded-full bg-slate-200"
          role="progressbar"
          aria-label="ATS compatibility"
          aria-valuenow={safeScore}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={`h-full rounded-full transition-all duration-700 ${scoreBarColor}`}
            style={{ width: `${safeScore}%` }}
          />
        </div>
      </div>

      {/* Suggestions */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800">
            Recommendations
          </h3>

          <span className="text-xs font-medium text-slate-400">
            {suggestions.length}{" "}
            {suggestions.length === 1 ? "insight" : "insights"}
          </span>
        </div>

        {suggestions.length > 0 ? (
          suggestions.map((suggestion, index) => {
            const isGood = suggestion.type === "good";

            return (
              <div
                key={`${suggestion.type}-${index}`}
                className={`
                  flex items-start gap-3 rounded-xl border p-4
                  ${
                    isGood
                      ? "border-emerald-100 bg-emerald-50/50"
                      : "border-amber-100 bg-amber-50/50"
                  }
                `}
              >
                <div
                  className={`
                    flex size-8 shrink-0 items-center justify-center
                    rounded-lg text-sm font-bold
                    ${
                      isGood
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-amber-100 text-amber-700"
                    }
                  `}
                >
                  {isGood ? "✓" : "!"}
                </div>

                <div className="min-w-0 flex-1">
                  <p
                    className={`text-xs font-bold ${
                      isGood ? "text-emerald-700" : "text-amber-700"
                    }`}
                  >
                    {isGood ? "Good" : "Improve"}
                  </p>

                  <p className="mt-1 text-sm leading-relaxed text-slate-700">
                    {suggestion.tip}
                  </p>
                </div>
              </div>
            );
          })
        ) : (
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
            <p className="text-sm text-slate-500">
              No ATS recommendations are available for this resume.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
