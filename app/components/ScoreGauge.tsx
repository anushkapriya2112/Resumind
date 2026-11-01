
import { useEffect, useRef, useState } from "react";

const ScoreGauge = ({ score = 75 }: { score: number }) => {
  const [pathLength, setPathLength] = useState(0);
  const pathRef = useRef<SVGPathElement>(null);

  const safeScore = Math.min(100, Math.max(0, score));
  const percentage = safeScore / 100;

  useEffect(() => {
    if (pathRef.current) {
      setPathLength(pathRef.current.getTotalLength());
    }
  }, []);

  return (
    <div className="flex flex-col items-center">
      <div className="relative h-24 w-44">
        <svg
          viewBox="0 0 100 55"
          className="h-full w-full"
          role="img"
          aria-label={`Resume score: ${safeScore} out of 100`}
        >
          <defs>
            <linearGradient
              id="scoreGaugeGradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#c4b5fd" />
            </linearGradient>
          </defs>

          {/* Background arc */}
          <path
            d="M10,50 A40,40 0 0,1 90,50"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="10"
            strokeLinecap="round"
          />

          {/* Score arc */}
          <path
            ref={pathRef}
            d="M10,50 A40,40 0 0,1 90,50"
            fill="none"
            stroke="url(#scoreGaugeGradient)"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={pathLength}
            strokeDashoffset={pathLength * (1 - percentage)}
            className="transition-all duration-700"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-end pb-1">
          <span className="text-2xl font-extrabold tracking-tight text-slate-900">
            {safeScore}
            <span className="ml-1 text-sm font-semibold text-slate-400">
              /100
            </span>
          </span>
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-violet-600">
            Resume score
          </span>
        </div>
      </div>
    </div>
  );
};

export default ScoreGauge;
