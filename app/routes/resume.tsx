
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import ATS from "~/components/ATS.tsx";
import Details from "~/components/Details";
import Summary from "~/components/Summary";
import { supabase } from "~/lib/supabase";

export const meta = () => [
  { title: "Resumind | Review" },
  { name: "description", content: "Detailed overview of your resume" },
];

type Feedback = {
  overallScore: number;
  ATS: {
    score: number;
    tips: { type: "good" | "improve"; tip: string }[];
  };
  toneAndStyle: {
    score: number;
    tips: {
      type: "good" | "improve";
      tip: string;
      explanation: string;
    }[];
  };
  content: {
    score: number;
    tips: {
      type: "good" | "improve";
      tip: string;
      explanation: string;
    }[];
  };
  structure: {
    score: number;
    tips: {
      type: "good" | "improve";
      tip: string;
      explanation: string;
    }[];
  };
  skills: {
    score: number;
    tips: {
      type: "good" | "improve";
      tip: string;
      explanation: string;
    }[];
  };
};

const Resume = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(true);
  const [imageUrl, setImageUrl] = useState("");
  const [resumeUrl, setResumeUrl] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let isActive = true;

    const loadResume = async () => {
      if (!id) {
        if (isActive) {
          setLoadError("This review link is missing its resume ID.");
        }
        return;
      }

      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          navigate(`/auth?next=/resume/${id}`);
          return;
        }

        const { data: resume, error: resumeError } = await supabase
          .from("resumes")
          .select("resume_path, image_path, feedback")
          .eq("id", id)
          .eq("user_id", user.id)
          .single();

        if (resumeError || !resume) {
          console.error("Could not load resume record:", resumeError);
          if (isActive) {
            setLoadError(
              resumeError?.message ?? "No saved review was found for this link."
            );
          }
          return;
        }

        const [resumeFile, imageFile] = await Promise.all([
          supabase.storage
            .from("resumes")
            .createSignedUrl(resume.resume_path, 60 * 60),
          supabase.storage
            .from("resumes")
            .createSignedUrl(resume.image_path, 60 * 60),
        ]);

        if (resumeFile.error || imageFile.error) {
          console.error(
            "Could not create resume file URLs:",
            resumeFile.error || imageFile.error,
          );
          if (isActive) {
            setLoadError(
              resumeFile.error?.message ??
                imageFile.error?.message ??
                "Could not create links to the saved resume files."
            );
          }
          return;
        }

        if (!isActive) return;

        setResumeUrl(resumeFile.data.signedUrl);
        setImageUrl(imageFile.data.signedUrl);
        setFeedback(resume.feedback as Feedback);
      } catch (error) {
        console.error("Failed to load resume:", error);
        if (isActive) {
          setLoadError(
            error instanceof Error ? error.message : "An unexpected error occurred."
          );
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    loadResume();

    return () => {
      isActive = false;
    };
  }, [id, navigate]);

  return (
    <main className="!pt-0 min-h-screen bg-slate-50">
      {/* Top navigation */}
      <nav className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur-xl sm:px-6 lg:px-8">
        <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-4">
          <Link
            to="/"
            className="group inline-flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-slate-100 sm:px-3"
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-violet-600 shadow-md shadow-violet-600/20 transition-transform group-hover:-translate-x-0.5">
              <img
                src="/icons/back.svg"
                alt=""
                className="size-3 brightness-0 invert"
              />
            </span>

            <span className="text-sm font-semibold text-slate-700 transition-colors group-hover:text-violet-600">
              Back to Homepage
            </span>
          </Link>

          <div className="hidden items-center gap-2 rounded-full border border-violet-100 bg-violet-50 px-3 py-1.5 sm:flex">
            <span className="size-2 rounded-full bg-emerald-500" />
            <span className="text-xs font-semibold text-violet-700">
              AI Resume Review
            </span>
          </div>
        </div>
      </nav>

      {/* Page content */}
      <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:grid-cols-[minmax(320px,0.85fr)_minmax(0,1.4fr)] lg:gap-8 lg:px-8">
        {/* Resume preview */}
        <section className="min-w-0">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                  Your document
                </p>
                <h2 className="mt-1 text-base font-bold text-slate-900">
                  Resume preview
                </h2>
              </div>

              {resumeUrl && (
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition-all hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
                >
                  Open PDF
                  <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>

            <div className="flex min-h-[320px] items-start justify-center bg-slate-100/80 p-4 sm:p-6 lg:min-h-[650px]">
              {imageUrl && resumeUrl ? (
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full max-w-[600px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg shadow-slate-900/5 transition-shadow hover:shadow-xl hover:shadow-slate-900/10"
                >
                  <img
                    src={imageUrl}
                    className="h-auto w-full object-contain"
                    title="Resume"
                    alt="Resume preview"
                  />
                </a>
              ) : isLoading ? (
                <div className="flex min-h-[320px] w-full flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-slate-300 bg-white/70">
                  <div className="size-10 animate-spin rounded-full border-4 border-violet-100 border-t-violet-600" />
                  <p className="text-sm font-medium text-slate-500">
                    Loading your resume...
                  </p>
                </div>
              ) : (
                <div className="flex min-h-[320px] w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-white/70 px-5 text-center">
                  <span className="text-3xl">📄</span>
                  <p className="text-sm font-semibold text-slate-700">
                    Resume preview unavailable
                  </p>
                  <p className="text-xs text-slate-500">
                    We couldn’t load the preview image.
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 border-t border-slate-100 px-5 py-4 sm:px-6">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-lg">
                ✨
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Your resume, reviewed by AI
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                  Explore your scores and personalized improvement tips.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Feedback */}
        <section className="min-w-0">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-violet-600">
                Your results
              </p>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                Resume Review
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-500">
                See what’s working in your resume and discover where you can
                make it stronger.
              </p>
            </div>

            {feedback && (
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-2">
                <span className="size-2 rounded-full bg-emerald-500" />
                <span className="text-xs font-semibold text-emerald-700">
                  Analysis complete
                </span>
              </div>
            )}
          </div>

          {feedback ? (
            <div className="flex animate-in flex-col gap-6 fade-in duration-700">
              <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
                <Summary feedback={feedback} />
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
                <ATS
                  score={feedback.ATS.score || 0}
                  suggestions={feedback.ATS.tips || []}
                />
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
                <Details feedback={feedback} />
              </div>
            </div>
          ) : isLoading ? (
            <div className="flex min-h-[420px] flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
              <div className="mb-5 flex size-16 items-center justify-center rounded-2xl bg-violet-50">
                <div className="size-9 animate-spin rounded-full border-4 border-violet-100 border-t-violet-600" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">
                Preparing your review
              </h2>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
                We’re loading your resume and feedback. This should only take a
                moment.
              </p>
            </div>
          ) : (
            <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-rose-50 text-xl text-rose-600">
                !
              </div>
              <h2 className="text-lg font-bold text-slate-900">
                Review unavailable
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {loadError ||
                  "We couldn’t load this resume review. Please try again."}
              </p>
              <Link
                to="/"
                className="mt-5 inline-flex items-center justify-center rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-violet-600/20 transition-all hover:-translate-y-0.5 hover:bg-violet-700"
              >
                Back to Homepage
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

export default Resume;
