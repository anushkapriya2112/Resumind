
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import Navbar from '~/components/Navbar';
import ResumeCard from '~/components/ResumeCard';
import { supabase } from '~/lib/supabase';
import type { Route } from './+types/home';

export function meta({}: Route.MetaArgs) {
  return [
    { title: 'Resumind | Dashboard' },
    {
      name: 'description',
      content: 'Track your applications and get smart AI-powered resume feedback.',
    },
  ];
}

type ResumeRecord = {
  id: string;
  company_name: string;
  job_title: string;
  image_path: string;
  feedback: {
    overallScore?: number;
    [key: string]: unknown;
  } | null;
};

type ResumeCardData = {
  id: string;
  companyName: string;
  jobTitle: string;
  imagePath: string;
  feedback: ResumeRecord['feedback'];
};

export default function Home() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [resumes, setResumes] = useState<ResumeCardData[]>([]);

  useEffect(() => {
    let isActive = true;

    const loadResumes = async () => {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          navigate('/auth?next=/');
          return;
        }

        const { data, error } = await supabase
          .from('resumes')
          .select('id, company_name, job_title, image_path, feedback')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Could not load resumes:', error);
          return;
        }

        const records = (data ?? []) as ResumeRecord[];

        const cardData = await Promise.all(
          records.map(async (resume) => {
            const { data: imageData, error: imageError } =
              await supabase.storage
                .from('resumes')
                .createSignedUrl(resume.image_path, 60 * 60);

            if (imageError) {
              console.error(
                `Could not load preview for resume ${resume.id}:`,
                imageError,
              );
            }

            return {
              id: resume.id,
              companyName: resume.company_name,
              jobTitle: resume.job_title,
              imagePath: imageData?.signedUrl ?? '',
              feedback: resume.feedback,
            };
          }),
        );

        if (isActive) {
          setResumes(cardData);
        }
      } catch (error) {
        console.error('Failed to load resumes:', error);
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    loadResumes();

    return () => {
      isActive = false;
    };
  }, [navigate]);

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f9fc]">
        <div className="flex flex-col items-center gap-5">
          <div className="relative flex h-14 w-14 items-center justify-center">
            <div className="absolute inset-0 animate-spin rounded-full border-[3px] border-violet-100 border-t-violet-600" />
            <span className="text-lg font-extrabold text-violet-600">R</span>
          </div>

          <div className="text-center">
            <p className="font-semibold text-slate-800">
              Preparing your workspace
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Gathering your resume reviews...
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden !bg-[#f8f9fc] !pt-0">
      {/* Background accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-violet-200/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-40 h-[28rem] w-[28rem] rounded-full bg-indigo-200/25 blur-3xl"
      />

      {/* Navigation */}
      <div className="relative z-10 px-4 pt-4 sm:px-6 sm:pt-6">
        <Navbar />
      </div>

      <section className="relative z-10 mx-auto flex w-full max-w-7xl flex-col gap-12 px-4 pb-16 pt-10 sm:px-6 sm:pt-14 lg:px-8">
        {/* Welcome header */}
        <header className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex max-w-3xl flex-col items-start gap-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-100 bg-white px-3.5 py-2 text-xs font-bold uppercase tracking-[0.12em] text-violet-700 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Your resume workspace
            </div>

            <div>
              <h1 className="!mb-4 !text-left !text-4xl !leading-[1.08] !tracking-[-0.045em] sm:!text-5xl lg:!text-6xl">
                Your next opportunity
                <br className="hidden sm:block" /> starts with a{' '}
                <span className="bg-gradient-to-r from-violet-600 to-indigo-500 bg-clip-text text-transparent">
                  strong resume.
                </span>
              </h1>

              <p className="max-w-2xl text-base leading-7 text-slate-500 sm:text-lg">
                Keep your applications organized, review your resume scores,
                and turn AI-powered feedback into your next career move.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/upload')}
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-3 rounded-xl bg-violet-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition duration-200 hover:-translate-y-0.5 hover:bg-violet-700 hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-violet-200"
          >
            <span aria-hidden="true" className="text-xl leading-none">
              +
            </span>
            Analyze a resume
          </button>
        </header>

        {/* Dashboard overview */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Resumes reviewed
                </p>
                <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                  {resumes.length}
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-2xl text-violet-600">
                <span aria-hidden="true">▤</span>
              </div>
            </div>

            <p className="mt-3 text-sm text-slate-400">
              Your saved resume reviews
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  AI-powered insights
                </p>
                <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                  Ready
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-2xl text-emerald-600">
                <span aria-hidden="true">✦</span>
              </div>
            </div>

            <p className="mt-3 text-sm text-slate-400">
              Personalized feedback for your resume
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Your next step
                </p>
                <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                  Improve
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-2xl text-amber-500">
                <span aria-hidden="true">↗</span>
              </div>
            </div>

            <p className="mt-3 text-sm text-slate-400">
              Use your feedback to stand out
            </p>
          </div>
        </div>

        {/* Resume collection */}
        <section className="flex flex-col gap-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-violet-600">
                Your workspace
              </p>

              <h2 className="!mb-0 !mt-2 !text-2xl !font-bold !tracking-tight !text-slate-900 sm:!text-3xl">
                Recent resume reviews
              </h2>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
                Pick up where you left off and explore your personalized
                feedback.
              </p>
            </div>

            {resumes.length > 0 && (
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-500 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-violet-500" />
                {resumes.length}{' '}
                {resumes.length === 1 ? 'resume' : 'resumes'} saved
              </div>
            )}
          </div>

          {resumes.length > 0 ? (
            <div className="resumes-grid">
              {resumes.map((resume) => (
                <ResumeCard key={resume.id} resume={resume} />
              ))}
            </div>
          ) : (
            <div className="overflow-hidden rounded-3xl border border-violet-100 bg-white shadow-sm">
              <div className="flex flex-col items-center px-6 py-14 text-center sm:px-12 sm:py-20">
                <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-100 text-4xl text-violet-600">
                  <span aria-hidden="true">✦</span>
                </div>

                <span className="rounded-full bg-violet-50 px-4 py-2 text-xs font-bold uppercase tracking-widest text-violet-600">
                  A fresh start
                </span>

                <h3 className="!mb-0 !mt-5 !text-2xl !font-bold !tracking-tight !text-slate-900 sm:!text-3xl">
                  Your resume journey starts here
                </h3>

                <p className="mt-3 max-w-lg text-sm leading-7 text-slate-500 sm:text-base">
                  Upload your resume to get an AI-powered review, discover
                  opportunities to improve, and make your next application
                  stronger.
                </p>

                <button
                  type="button"
                  onClick={() => navigate('/upload')}
                  className="mt-8 inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-violet-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition duration-200 hover:-translate-y-0.5 hover:bg-violet-700 hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-violet-200"
                >
                  <span aria-hidden="true" className="text-xl leading-none">
                    +
                  </span>
                  Upload your first resume
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Helpful reminder */}
        <aside className="flex flex-col gap-5 rounded-2xl border border-violet-100 bg-gradient-to-r from-violet-50 via-indigo-50/70 to-white p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-2xl shadow-sm">
              <span aria-hidden="true">💡</span>
            </div>

            <div>
              <h3 className="!mb-0 !text-base !font-bold !text-slate-900">
                Small improvements make a big difference
              </h3>

              <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
                Tailor your resume to each role and use your feedback to
                highlight the experience that matters most.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/upload')}
            className="shrink-0 rounded-xl border border-violet-200 bg-white px-5 py-3 text-sm font-semibold text-violet-700 shadow-sm transition hover:border-violet-300 hover:bg-violet-50"
          >
            Review a resume
          </button>
        </aside>
      </section>
    </main>
  );
}
