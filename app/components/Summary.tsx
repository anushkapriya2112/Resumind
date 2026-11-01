
import ScoreGauge from "./ScoreGauge";
import ScoreBadge from "./ScoreBadge";

const Category = ({
  title,
  score,
}: {
  title: string;
  score: number;
}) => {
  const textColor =
    score > 70
      ? "text-emerald-600"
      : score > 49
        ? "text-amber-600"
        : "text-rose-600";

  const barColor =
    score > 70
      ? "bg-emerald-500"
      : score > 49
        ? "bg-amber-500"
        : "bg-rose-500";

  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 transition-colors hover:bg-white hover:border-violet-100">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-2">
          <p className="truncate text-sm font-semibold text-slate-700">
            {title}
          </p>
          <ScoreBadge score={score} />
        </div>

        <p className={`shrink-0 text-lg font-bold tabular-nums ${textColor}`}>
          {score}
          <span className="ml-0.5 text-xs font-medium text-slate-400">
            /100
          </span>
        </p>
      </div>

      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className={`h-full rounded-full transition-all duration-700 ${barColor}`}
          style={{
            width: `${Math.min(100, Math.max(0, score))}%`,
          }}
        />
      </div>
    </div>
  );
};

const Summary = ({ feedback }: { feedback: Feedback }) => {
  return (
    <div className="w-full">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-6">
        <div className="flex shrink-0 items-center justify-center rounded-2xl bg-violet-50 p-3">
          <ScoreGauge score={feedback.overallScore} />
        </div>

        <div className="flex flex-col gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-violet-600">
              Overall performance
            </p>

            <h2 className="mt-1 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
              Your Resume Score
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-slate-500">
            Your score is based on the key areas below. Use these insights to
            understand your strengths and where your resume can improve.
          </p>
        </div>
      </div>

      <div className="my-6 h-px w-full bg-slate-100" />

      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-800">
          Score breakdown
        </h3>

        <span className="text-xs font-medium text-slate-400">
          4 categories
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Category
          title="Tone & Style"
          score={feedback.toneAndStyle.score}
        />

        <Category
          title="Content"
          score={feedback.content.score}
        />

        <Category
          title="Structure"
          score={feedback.structure.score}
        />

        <Category
          title="Skills"
          score={feedback.skills.score}
        />
      </div>
    </div>
  );
};

export default Summary;
