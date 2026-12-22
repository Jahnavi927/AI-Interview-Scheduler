const ai = require("../utils/gemini");
const { downloadResume } = require("../utils/supabaseStorage");
const { extractTextFromPDF } = require("../utils/pdfParser");
const candidateRepository = require("../repositories/candidateRepository");
const aiRepository = require("../repositories/aiRepository");
const { resumeAnalysisPrompt } = require("../ai/prompts");

const GEMINI_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash",
  "gemini-3.1-flash-lite",
];

const cleanJson = (text = "") => {
  return String(text)
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const getStatusCode = (error) => {
  return (
    error?.status ||
    error?.code ||
    error?.response?.status ||
    (typeof error?.message === "string" && error.message.includes("503") ? 503 : null) ||
    (typeof error?.message === "string" && error.message.includes("429") ? 429 : null)
  );
};

const isRetryableGeminiError = (error) => {
  const status = getStatusCode(error);
  const msg = String(error?.message || "").toUpperCase();
  return (
    status === 503 ||
    status === 429 ||
    status === 500 ||
    status === 504 ||
    msg.includes("UNAVAILABLE") ||
    msg.includes("RESOURCE_EXHAUSTED") ||
    msg.includes("OVERLOADED") ||
    msg.includes("DEADLINE_EXCEEDED")
  );
};

const generateWithRetry = async (prompt) => {
  let lastError = null;

  for (const model of GEMINI_MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
        });
        if (!response?.text) {
          throw new Error("Empty response received from Gemini.");
        }
        return response.text;
      } catch (error) {
        lastError = error;
        const retryable = isRetryableGeminiError(error);
        console.warn(
          `Gemini attempt ${attempt} failed for model ${model}: status=${getStatusCode(error) || "unknown"} message=${error.message}`
        );
        if (!retryable) {
          break;
        }
        if (attempt < 2) {
          await sleep(1000 * attempt);
        }
      }
    }
  }

  const status = getStatusCode(lastError);
  if (status === 429) {
    const err = new Error(
      "AI analysis rate limit reached. Please wait a moment and try again."
    );
    err.statusCode = 429;
    throw err;
  }
  if (status === 503 || isRetryableGeminiError(lastError)) {
    const err = new Error(
      "Gemini AI service is temporarily unavailable due to high demand. Please try again in a few moments."
    );
    err.statusCode = 503;
    throw err;
  }

  const err = new Error(lastError?.message || "Failed to analyze resume with Gemini AI.");
  err.statusCode = 500;
  throw err;
};

const toArray = (val) => (Array.isArray(val) ? val : []);

/**
 * Analyze Resume
 */
const analyzeResume = async (userId) => {
  if (!process.env.GEMINI_API_KEY) {
    const err = new Error("Gemini API is not configured on the server.");
    err.statusCode = 503;
    throw err;
  }

  const candidate = await candidateRepository.getCandidateProfileByUserId(userId);
  if (!candidate) {
    const err = new Error("Candidate profile not found.");
    err.statusCode = 404;
    throw err;
  }

  if (!candidate.resume_url) {
    const err = new Error("Resume not uploaded.");
    err.statusCode = 400;
    throw err;
  }

  const resumeBuffer = await downloadResume(candidate.resume_url);
  const resumeText = await extractTextFromPDF(resumeBuffer);

  if (!resumeText?.trim()) {
    const err = new Error("Unable to extract text from resume.");
    err.statusCode = 400;
    throw err;
  }

  const prompt = resumeAnalysisPrompt(resumeText);
  const rawText = await generateWithRetry(prompt);

  let analysis;
  try {
    analysis = JSON.parse(cleanJson(rawText));
  } catch {
    const err = new Error("AI returned an invalid response format. Please try again.");
    err.statusCode = 502;
    throw err;
  }

  const savedAnalysis = await aiRepository.saveResumeAnalysis({
    candidate_id: candidate.id,
    summary: analysis.summary || "",
    technical_skills: toArray(analysis.technicalSkills),
    soft_skills: toArray(analysis.softSkills),
    experience: toArray(analysis.experience),
    education: toArray(analysis.education),
    projects: toArray(analysis.projects),
    certifications: toArray(analysis.certifications),
    resume_score: Number.isFinite(Number(analysis.resumeScore))
      ? Math.max(0, Math.min(100, Math.round(Number(analysis.resumeScore))))
      : 0,
    missing_skills: toArray(analysis.missingSkills),
    strengths: toArray(analysis.strengths),
    weaknesses: toArray(analysis.weaknesses),
    recommended_role: analysis.recommendedRole || "",
    interview_questions: analysis.interviewQuestions || {
      technical: [],
      behavioral: [],
      project: [],
      hr: [],
    },
  });

  return savedAnalysis;
};

/**
 * Get Resume Analysis
 */
const getResumeAnalysis = async (userId) => {
  const candidate = await candidateRepository.getCandidateProfileByUserId(userId);
  if (!candidate) {
    const err = new Error("Candidate profile not found.");
    err.statusCode = 404;
    throw err;
  }

  const analysis = await aiRepository.getResumeAnalysis(candidate.id);
  if (!analysis) {
    const err = new Error("Resume analysis not found.");
    err.statusCode = 404;
    throw err;
  }

  return analysis;
};

module.exports = {
  analyzeResume,
  getResumeAnalysis,
};
