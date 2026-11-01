
type Tip = {
  type: "good" | "improve";
  tip: string;
  explanation?: string;
};

type FeedbackSection = {
  score: number;
  tips: Tip[];
};

type Feedback = {
  overallScore: number;
  ATS: FeedbackSection;
  toneAndStyle: FeedbackSection;
  content: FeedbackSection;
  structure: FeedbackSection;
  skills: FeedbackSection;
};

type DetailsProps = {
  feedback: Feedback;
};

export default function Details({ feedback }: DetailsProps) {
  const sections: {
    title: string;
    data: FeedbackSection;
    description: string;
  }[] = [
    {
      title: "Tone & Style",
      data: feedback.toneAndStyle,
      description: "The voice and professionalism of your resume.",
    },
    {
      title: "Content",
      data: feedback.content,
      description: "The relevance and impact of your experience.",
    },
    {
      title: "Structure",
      data: feedback.structure,
      description: "The organization and readability of your resume.",
    },
    {
      title: "Skills",
      data: feedback.skills,
      description: "How effectively your skills are presented.",
    },
  ];

  return (
    <section className="flex flex-col gap-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-violet-600">
          Detailed feedback
        </p>

        <h2 className="mt-1 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
          Resume Details
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          Explore what’s working well and what you can improve in each area.
        </p>
      </div>

      <div className="flex flex-col gap-5">
        {sections.map((section) => {
          const safeScore = Math.min(
            100,
            Math.max(0, section.data.score),
          );

          const scoreColor =
            safeScore > 70
              ? "text-emerald-600"
              : safeScore > 49
                ? "text-amber-600"
                : "text-rose-600";

          const barColor =
            safeScore > 70
              ? "bg-emerald-500"
              : safeScore > 49
                ? "bg-amber-500"
                : "bg-rose-500";

          return (
            <div
              key={section.title}
              className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"
            >
              {/* Category header */}
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-slate-900">
                    {section.title}
                  </h3>

                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    {section.description}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <p className={`text-lg font-extrabold tabular-nums ${scoreColor}`}>
                    {safeScore}
                    <span className="ml-0.5 text-xs font-semibold text-slate-400">
                      /100
                    </span>
                  </p>
                </div>
              </div>

              {/* Category progress */}
              <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${barColor}`}
                  style={{ width: `${safeScore}%` }}
                />
              </div>

              {/* Feedback tips */}
              {section.data.tips.length > 0 && (
                <div className="mt-4 flex flex-col gap-3">
                  {section.data.tips.map((tip, index) => {
                    const isGood = tip.type === "good";

                    return (
                      <div
                        key={`${section.title}-${index}`}
                        className={`
                          flex items-start gap-3 rounded-xl border p-3
                          ${
                            isGood
                              ? "border-emerald-100 bg-emerald-50/50"
                              : "border-amber-100 bg-amber-50/50"
                          }
                        `}
                      >
                        <span
                          className={`
                            flex size-7 shrink-0 items-center justify-center
                            rounded-lg text-xs font-bold
                            ${
                              isGood
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-amber-100 text-amber-700"
                            }
                          `}
                          aria-hidden="true"
                        >
                          {isGood ? "✓" : "!"}
                        </span>

                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-xs font-bold ${
                              isGood
                                ? "text-emerald-700"
                                : "text-amber-700"
                            }`}
                          >
                            {isGood ? "Good" : "Improve"}
                          </p>

                          <p className="mt-1 text-sm font-semibold leading-relaxed text-slate-800">
                            {tip.tip}
                          </p>

                          {tip.explanation && (
                            <p className="mt-2 text-sm leading-relaxed text-slate-600">
                              {tip.explanation}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {section.data.tips.length === 0 && (
                <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-500">
                  No detailed suggestions are available for this category.
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
