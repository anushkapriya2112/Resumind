
import type { Route } from "./+types/api.feedback";
import { GoogleGenAI } from "@google/genai";

type FeedbackRequest = {
  resumeBase64?: string;
  companyName?: string;
  jobTitle?: string;
  jobDescription?: string;
};

const apiKey = process.env.GEMINI_API_KEY;

// Confirm that this model ID is available to your Gemini API key.
const MODEL_NAME = "gemini-3.8-flash";

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isTemporaryError(error: unknown): boolean {
  const message =
    error instanceof Error ? error.message : String(error);

  return (
    message.includes("503") ||
    message.includes("UNAVAILABLE") ||
    message.includes("429") ||
    message.includes("RESOURCE_EXHAUSTED") ||
    message.toLowerCase().includes("high demand")
  );
}

async function generateWithRetry(
  ai: GoogleGenAI,
  contents: Parameters<
    typeof ai.models.generateContent
  >[0]["contents"],
  config: Parameters<
    typeof ai.models.generateContent
  >[0]["config"]
) {
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await ai.models.generateContent({
        model: MODEL_NAME,
        contents,
        config,
      });
    } catch (error) {
      if (!isTemporaryError(error) || attempt === maxAttempts) {
        throw error;
      }

      // Wait 2 seconds, then 4 seconds before retrying.
      await wait(attempt * 2000);
    }
  }

  throw new Error("Gemini request failed after retries.");
}

export async function action({ request }: Route.ActionArgs) {
  if (request.method !== "POST") {
    return Response.json(
      { error: "Method not allowed" },
      { status: 405 }
    );
  }

  if (!apiKey) {
    console.error(
      "GEMINI_API_KEY is missing from the server environment."
    );

    return Response.json(
      { error: "Gemini is not configured on the server." },
      { status: 500 }
    );
  }

  try {
    const body = (await request.json()) as FeedbackRequest;

    const {
      resumeBase64,
      companyName,
      jobTitle,
      jobDescription,
    } = body;

    if (
      !resumeBase64 ||
      !companyName?.trim() ||
      !jobTitle?.trim() ||
      !jobDescription?.trim()
    ) {
      return Response.json(
        {
          error:
            "Please provide the resume and job details.",
        },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const prompt = `
You are an expert resume reviewer and Applicant Tracking System (ATS) specialist.

Analyze the attached PDF resume for the following job:

Company: ${companyName}
Job Title: ${jobTitle}

Job Description:
${jobDescription}

Provide a thorough, candid, useful review. Evaluate the resume against the job description.
Do not invent experience, skills, qualifications, or achievements that are not in the resume.

Return ONLY valid JSON. Do not include Markdown fences or any text outside the JSON.

Use exactly this structure:

{
  "overallScore": 0,
  "ATS": {
    "score": 0,
    "tips": [
      {
        "type": "good",
        "tip": "A concise ATS observation"
      }
    ]
  },
  "toneAndStyle": {
    "score": 0,
    "tips": [
      {
        "type": "improve",
        "tip": "A concise observation",
        "explanation": "A clear explanation and practical improvement"
      }
    ]
  },
  "content": {
    "score": 0,
    "tips": [
      {
        "type": "improve",
        "tip": "A concise observation",
        "explanation": "A clear explanation and practical improvement"
      }
    ]
  },
  "structure": {
    "score": 0,
    "tips": [
      {
        "type": "improve",
        "tip": "A concise observation",
        "explanation": "A clear explanation and practical improvement"
      }
    ]
  },
  "skills": {
    "score": 0,
    "tips": [
      {
        "type": "improve",
        "tip": "A concise observation",
        "explanation": "A clear explanation and practical improvement"
      }
    ]
  }
}

Scoring:
- Use scores from 0 to 100.
- overallScore should reflect the resume's overall suitability for this job.
- ATS should evaluate ATS readability, keywords, and formatting.
- toneAndStyle should evaluate clarity, professionalism, and impact.
- content should evaluate relevance, evidence, and accomplishments.
- structure should evaluate organization and readability.
- skills should evaluate relevant skills and evidence of them.
- Use "good" for positive tips and "improve" for areas needing improvement.
- Include practical, specific tips rather than generic advice.
- Each tip must include "type" and "tip".
- For toneAndStyle, content, structure, and skills, each tip must also include "explanation".
`;

    const response = await generateWithRetry(
      ai,
      [
        {
          role: "user",
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: "application/pdf",
                data: resumeBase64,
              },
            },
          ],
        },
      ],
      {
        responseMimeType: "application/json",
      }
    );

    const responseText = response.text;

    if (!responseText) {
      throw new Error("Gemini returned an empty response.");
    }

    const feedback = JSON.parse(responseText);

    return Response.json({ feedback });
  } catch (error) {
    console.error(
      "Gemini feedback request failed:",
      error
    );

    const temporary = isTemporaryError(error);

    return Response.json(
      {
        error: temporary
          ? "The AI service is temporarily busy. Please try again in a minute."
          : "Failed to analyze the resume. Please try again.",
      },
      {
        status: temporary ? 503 : 500,
      }
    );
  }
}
