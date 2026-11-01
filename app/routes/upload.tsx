
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import Navbar from "~/components/Navbar";
import FileUploader from "~/components/FileUploader";
import { supabase } from "~/lib/supabase";
import { convertPdfToImage } from "~/lib/pdf2img";
import { generateUUID } from "~/lib/utils";

export const meta = () => [
  { title: "Resumind | Upload" },
  {
    name: "description",
    content: "Get smart AI-powered feedback for your dream job.",
  },
];

const fileToBase64 = async (file: File): Promise<string> => {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary);
};

const Upload = () => {
  const navigate = useNavigate();

  const [isProcessing, setIsProcessing] = useState(false);
  const [statusText, setStatusText] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const handleFileSelect = (selectedFile: File | null) => {
    setFile(selectedFile);
  };

  const handleAnalyze = async ({
    companyName,
    jobTitle,
    jobDescription,
    file,
  }: {
    companyName: string;
    jobTitle: string;
    jobDescription: string;
    file: File;
  }) => {
    let resumePath: string | undefined;
    let imagePath: string | undefined;
    let resumeId: string | undefined;

    try {
      setIsProcessing(true);
      setStatusText("Checking your account...");

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;

      if (!user) {
        navigate("/auth?next=/upload");
        return;
      }

      resumeId = generateUUID();

      const resumeFilePath = `${user.id}/${resumeId}/resume.pdf`;
      const previewFilePath = `${user.id}/${resumeId}/preview.png`;

      setStatusText("Converting your resume to an image...");

      const imageResult = await convertPdfToImage(file);
      const imageBlob =
        (imageResult as any)?.file || (imageResult as any)?.blob;

      if (!imageBlob) {
        throw new Error(
          (imageResult as any)?.error || "Failed to convert PDF to image"
        );
      }

      const imageFile =
        imageBlob instanceof File
          ? imageBlob
          : new File([imageBlob], "preview.png", {
              type: "image/png",
            });

      setStatusText("Uploading your resume...");

      const { error: resumeUploadError } = await supabase.storage
        .from("resumes")
        .upload(resumeFilePath, file, {
          contentType: "application/pdf",
          upsert: false,
        });

      if (resumeUploadError) throw resumeUploadError;

      resumePath = resumeFilePath;

      setStatusText("Uploading the preview image...");

      const { error: imageUploadError } = await supabase.storage
        .from("resumes")
        .upload(previewFilePath, imageFile, {
          contentType: "image/png",
          upsert: false,
        });

      if (imageUploadError) throw imageUploadError;

      imagePath = previewFilePath;

      setStatusText("Analyzing your resume with Gemini...");

      const resumeBase64 = await fileToBase64(file);

      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resumeBase64,
          companyName,
          jobTitle,
          jobDescription,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to analyze resume");
      }

      if (!result.feedback) {
        throw new Error("Gemini returned no feedback");
      }

      setStatusText("Saving your analysis...");

      const { error: databaseError } = await supabase
        .from("resumes")
        .insert({
          id: resumeId,
          user_id: user.id,
          company_name: companyName,
          job_title: jobTitle,
          resume_path: resumePath,
          image_path: imagePath,
          feedback: result.feedback,
        });

      if (databaseError) throw databaseError;

      setStatusText("Analysis complete, redirecting...");

      navigate(`/resume/${resumeId}`);
    } catch (error) {
      console.error("Analysis failed:", error);

      // Remove uploaded files if analysis or database save failed.
      const pathsToRemove = [resumePath, imagePath].filter(
        (path): path is string => Boolean(path)
      );

      if (pathsToRemove.length > 0) {
        const { error: cleanupError } = await supabase.storage
          .from("resumes")
          .remove(pathsToRemove);

        if (cleanupError) {
          console.error("Failed to clean up uploaded files:", cleanupError);
        }
      }

      setStatusText(
        error instanceof Error
          ? `Error: ${error.message}`
          : "An error occurred during analysis."
      );

      setIsProcessing(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const companyName = formData
      .get("company-name")
      ?.toString()
      .trim();

    const jobTitle = formData
      .get("job-title")
      ?.toString()
      .trim();

    const jobDescription = formData
      .get("job-description")
      ?.toString()
      .trim();

    if (!file) {
      alert("Please upload your resume before continuing.");
      return;
    }

    if (!companyName || !jobTitle || !jobDescription) {
      return;
    }

    await handleAnalyze({
      companyName,
      jobTitle,
      jobDescription,
      file,
    });
  };

  return (
    <main className="relative !min-h-screen !bg-[#f7f8ff] !pt-0">
      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-violet-200/30 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-80 h-[28rem] w-[28rem] rounded-full bg-indigo-200/30 blur-3xl"
      />

      <div className="relative z-10 px-4 pt-4 sm:px-6 sm:pt-6">
        <Navbar />
      </div>

      <section className="relative z-10 mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 pb-16 pt-10 sm:px-6 sm:pt-14 lg:px-8">
        {/* Page heading */}
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/80 px-4 py-2 text-sm font-semibold text-indigo-700 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            AI-powered resume review
          </div>

          <h1 className="!max-w-4xl !text-4xl !leading-tight sm:!text-5xl lg:!text-6xl">
            Make your resume
            <br />
            <span>work for you.</span>
          </h1>

          <p className="max-w-2xl text-base leading-7 text-slate-500 sm:text-lg">
            Get personalized feedback, discover areas to improve, and make
            your next job application stand out.
          </p>
        </div>

        {isProcessing ? (
          /* Processing state */
          <div
            className="mx-auto flex w-full max-w-2xl flex-col items-center gap-6 rounded-[2rem] border border-indigo-100 bg-white/90 px-6 py-12 text-center shadow-[0_12px_40px_rgba(56,65,130,0.08)] sm:px-12 sm:py-16"
            role="status"
            aria-live="polite"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-indigo-50">
              <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
            </div>

            <div className="flex flex-col gap-3">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-500">
                Resume analysis in progress
              </span>

              <h2 className="!text-2xl !font-bold !text-slate-900 sm:!text-3xl">
                {statusText}
              </h2>

              <p className="mx-auto max-w-md text-sm leading-6 text-slate-500">
                We’re reviewing your resume against the job details. This
                can take a little while, so keep this page open.
              </p>
            </div>

            <img
              src="/images/resume-scan.gif"
              alt="Scanning your resume"
              className="w-48 rounded-2xl"
            />

            <div className="flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              Your resume is being processed securely
            </div>
          </div>
        ) : (
          /* Upload form */
          <div className="grid w-full grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.8fr)]">
            <form
              id="upload-form"
              onSubmit={handleSubmit}
              className="flex w-full flex-col gap-6 rounded-[2rem] border border-white/80 bg-white/90 p-5 shadow-[0_12px_40px_rgba(56,65,130,0.07)] backdrop-blur-sm sm:p-8"
            >
              <div className="flex flex-col gap-2 border-b border-slate-100 pb-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-lg font-bold text-indigo-600">
                    01
                  </div>

                  <div>
                    <h2 className="!text-lg !font-bold !text-slate-900">
                      Job details
                    </h2>
                    <p className="text-sm text-slate-500">
                      Tell us about the role you’re applying for.
                    </p>
                  </div>
                </div>
              </div>

              <div className="form-div">
                <label htmlFor="company-name">
                  Company Name
                </label>

                <input
                  type="text"
                  id="company-name"
                  name="company-name"
                  placeholder="e.g. Google"
                  autoComplete="organization"
                  required
                />
              </div>

              <div className="form-div">
                <label htmlFor="job-title">
                  Job Title
                </label>

                <input
                  type="text"
                  id="job-title"
                  name="job-title"
                  placeholder="e.g. Frontend Developer"
                  autoComplete="organization-title"
                  required
                />
              </div>

              <div className="form-div">
                <label htmlFor="job-description">
                  Job Description
                </label>

                <textarea
                  rows={6}
                  id="job-description"
                  name="job-description"
                  placeholder="Paste the job description here..."
                  required
                />
                <p className="text-xs leading-5 text-slate-400">
                  Include the responsibilities and qualifications to get
                  more relevant feedback.
                </p>
              </div>

              <div className="mt-2 flex items-center gap-3 border-t border-slate-100 pt-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-50 text-lg font-bold text-violet-600">
                  02
                </div>

                <div>
                  <h2 className="!text-lg !font-bold !text-slate-900">
                    Your resume
                  </h2>
                  <p className="text-sm text-slate-500">
                    Upload the PDF you want us to review.
                  </p>
                </div>
              </div>

              <div className="form-div">
                <label htmlFor="uploader">
                  Upload Resume
                </label>

                <div className="w-full rounded-2xl border border-dashed border-indigo-200 bg-indigo-50/40 p-3 transition hover:border-indigo-300 hover:bg-indigo-50/70">
                  <FileUploader onFileSelect={handleFileSelect} />
                </div>

                {file && (
                  <div
                    className="mt-2 flex w-full items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-3"
                    aria-live="polite"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-sm font-bold text-emerald-600 shadow-sm">
                      PDF
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-700">
                        {file.name}
                      </p>
                      <p className="text-xs text-emerald-700">
                        Resume selected
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <button
                className="mt-2 inline-flex w-full items-center justify-center gap-3 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-4 text-base font-semibold text-white shadow-lg shadow-indigo-500/20 transition duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-500/25 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-50"
                type="submit"
                disabled={isProcessing}
              >
                Analyze my resume
                <span aria-hidden="true" className="text-xl leading-none">
                  →
                </span>
              </button>

              <p className="text-center text-xs leading-5 text-slate-400">
                Your resume is securely stored in your private workspace.
              </p>
            </form>

            {/* Right-side information panel */}
            <aside className="flex w-full flex-col gap-6">
              <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-700 p-6 text-white shadow-[0_16px_44px_rgba(79,70,229,0.2)] sm:p-8">
                <div
                  aria-hidden="true"
                  className="absolute -right-20 -top-20 h-64 w-64 rounded-full border-[32px] border-white/5"
                />

                <div
                  aria-hidden="true"
                  className="absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-violet-400/20 blur-2xl"
                />

                <div className="relative z-10 flex flex-col gap-6">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-3xl backdrop-blur-sm">
                    ✦
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-indigo-100">
                      Your personal resume coach
                    </p>

                    <h2 className="!mt-3 !text-2xl !font-bold !leading-tight !text-white sm:!text-3xl">
                      Turn your experience into your next opportunity.
                    </h2>

                    <p className="mt-3 text-sm leading-6 text-indigo-100">
                      Get insights designed to help you present your
                      experience clearly and align your resume with the role.
                    </p>
                  </div>

                  <div className="flex flex-col gap-3">
                    {[
                      "ATS compatibility insights",
                      "Content and writing suggestions",
                      "Skills and structure review",
                    ].map((item) => (
                      <div key={item} className="flex items-center gap-3">
                        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-xs text-white">
                          ✓
                        </div>

                        <span className="text-sm font-medium text-white/95">
                          {item}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-[2rem] border border-indigo-100 bg-white/80 p-6 shadow-[0_8px_28px_rgba(56,65,130,0.05)] backdrop-blur-sm sm:p-8">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-2xl">
                    💡
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Pro tip
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-slate-500">
                      Use the job description from the actual role you’re
                      applying for. The more relevant context you provide,
                      the more useful your feedback can be.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center gap-2 py-2 text-xs font-medium text-slate-400">
                <span aria-hidden="true">🔒</span>
                Private, secure, and personalized to you
              </div>
            </aside>
          </div>
        )}
      </section>
    </main>
  );
};

export default Upload;
