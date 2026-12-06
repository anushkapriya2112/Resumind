
import { Link } from "react-router";
import ScoreCircle from "./ScoreCircle";

const ResumeCard = ({
  resume: { id, companyName, jobTitle, feedback, imagePath },
}: {
  resume: any;
}) => {
  return (
    <Link
      to={`/resume/${id}`}
      reloadDocument
      className="resume-card group flex flex-col gap-5 rounded-2xl p-5 transition-all duration-300 sm:p-6"
    >
      {/* Resume details */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-violet-600">
            Resume review
          </p>

          <h2 className="break-words text-lg font-bold tracking-tight text-slate-900 transition-colors group-hover:text-violet-700 sm:text-xl">
            {companyName}
          </h2>

          <h3 className="mt-1 break-words text-sm font-medium leading-relaxed text-slate-500">
            {jobTitle}
          </h3>
        </div>

        <div className="shrink-0 rounded-xl bg-violet-50 p-2">
          <ScoreCircle score={feedback?.overallScore ?? 0} />
        </div>
      </div>

      {/* Resume preview */}
      <div className="gradient-border overflow-hidden rounded-xl">
        <div className="h-full w-full overflow-hidden rounded-xl bg-slate-100">
          <img
            src={imagePath}
            alt={`Resume preview for ${companyName}`}
            loading="lazy"
            className="h-[350px] w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02] max-sm:h-[220px]"
          />
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="text-xs font-medium text-slate-400">
          View detailed feedback
        </span>

        <span
          aria-hidden="true"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-50 text-lg text-violet-600 transition-all duration-200 group-hover:translate-x-1 group-hover:bg-violet-600 group-hover:text-white"
        >
          →
        </span>
      </div>
    </Link>
  );
};

export default ResumeCard;
