import { useEffect, useState } from "react";
import { FiUploadCloud, FiCpu, FiExternalLink, FiCheckCircle, FiAlertTriangle } from "react-icons/fi";
import { Alert, PageHeader, Spinner } from "../../components/UI";
import {
  analyzeResume,
  getCandidateProfile,
  getResumeAnalysis,
  getResumeUrl,
  uploadResume,
} from "../../services/candidateService";
import { getErrorMessage } from "../../services/api";

export default function CandidateResumePage() {
  const [profile, setProfile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [alert, setAlert] = useState({ type: "success", message: "" });

  const load = async () => {
    setLoading(true);
    try {
      const [p, a] = await Promise.allSettled([getCandidateProfile(), getResumeAnalysis()]);
      if (p.status === "fulfilled") setProfile(p.value.data.data);
      if (a.status === "fulfilled") setAnalysis(a.value.data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setAlert({ type: "success", message: "" });
    try {
      const { data } = await uploadResume(file);
      setProfile(data.data);
      setAlert({ type: "success", message: "Resume uploaded! Click Analyze with Gemini AI to score it." });
    } catch (err) {
      setAlert({ type: "error", message: getErrorMessage(err) });
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleAnalyze = async () => {
    if (analyzing) return;
    setAnalyzing(true);
    setAlert({ type: "success", message: "" });
    try {
      const { data } = await analyzeResume();
      setAnalysis(data.data);
      setAlert({ type: "success", message: "AI resume analysis completed and saved!" });
    } catch (err) {
      setAlert({
        type: "error",
        message: getErrorMessage(
          err,
          "AI analysis is temporarily unavailable. Please try again shortly."
        ),
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleViewResume = async () => {
    try {
      const { data } = await getResumeUrl();
      if (data.data?.resumeUrl) window.open(data.data.resumeUrl, "_blank", "noopener");
    } catch (err) {
      setAlert({ type: "error", message: getErrorMessage(err) });
    }
  };

  if (loading) return <Spinner text="Loading resume & AI insights..." />;

  const toList = (val) => (Array.isArray(val) ? val : []);
  const getInterviewQuestionsList = (q) => {
    if (Array.isArray(q)) return q;
    if (q && typeof q === "object") {
      return Object.entries(q).flatMap(([category, items]) =>
        Array.isArray(items) ? items.map((text) => `[${category}] ${text}`) : []
      );
    }
    return [];
  };
  const questionItems = getInterviewQuestionsList(analysis?.interview_questions);

  return (
    <div>
      <PageHeader
        title="Resume & AI Analysis"
        subtitle="Upload your PDF resume and get instant Gemini-powered insights."
      />
      <Alert
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ ...alert, message: "" })}
      />

      <div className="glass-card rounded-2xl p-6 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-100 to-cyan-100 text-violet-700 flex items-center justify-center shrink-0">
            <FiUploadCloud className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#1e1b2e]">
              {profile?.resume_url ? "Resume on file" : "No resume uploaded yet"}
            </h2>
            <p className="text-sm text-[#64607d]">
              {profile?.resume_url
                ? "You can preview, replace your PDF, or re-run Gemini AI analysis."
                : "Upload a PDF resume (max 5 MB) to unlock AI scoring and job matching."}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {profile?.resume_url && (
            <button
              onClick={handleViewResume}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-white border border-violet-200 text-violet-700 hover:bg-violet-50"
            >
              Preview PDF <FiExternalLink className="w-3.5 h-3.5" />
            </button>
          )}
          <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-violet-100 text-violet-800 hover:bg-violet-200 cursor-pointer">
            {uploading ? "Uploading..." : profile?.resume_url ? "Replace PDF" : "Upload PDF"}
            <input type="file" accept="application/pdf" className="hidden" onChange={handleUpload} disabled={uploading} />
          </label>
          {profile?.resume_url && (
            <button
              onClick={handleAnalyze}
              disabled={analyzing}
              className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-sm"
            >
              <FiCpu className="w-4 h-4" />
              {analyzing ? "Analyzing..." : "Analyze with AI"}
            </button>
          )}
        </div>
      </div>

      {analysis ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="glass-card rounded-2xl p-6 text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Resume Score</p>
              <p className="text-5xl font-extrabold iridescent-text mt-2 font-display">
                {analysis.resume_score ?? "—"}
              </p>
              <p className="text-xs text-[#64607d] mt-1">out of 100</p>
            </div>
            <div className="glass-card rounded-2xl p-6 md:col-span-2 flex flex-col justify-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Recommended Role</p>
              <p className="text-xl font-bold text-[#1e1b2e] mt-1">
                {analysis.recommended_role || "—"}
              </p>
              {analysis.summary && (
                <p className="text-sm text-[#64607d] mt-2 leading-relaxed">{analysis.summary}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-sm font-bold text-[#1e1b2e] mb-3">Technical Skills</h3>
              <div className="flex flex-wrap gap-1.5">
                {toList(analysis.technical_skills).map((s, i) => (
                  <span key={i} className="text-xs px-2.5 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-100">
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-sm font-bold text-[#1e1b2e] mb-3">Missing Skills / Recommendations</h3>
              <div className="flex flex-wrap gap-1.5">
                {toList(analysis.missing_skills).length > 0 ? (
                  toList(analysis.missing_skills).map((s, i) => (
                    <span key={i} className="text-xs px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-100">
                      {s}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-[#64607d]">No major gaps flagged.</span>
                )}
              </div>
            </div>
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-sm font-bold text-emerald-700 flex items-center gap-1.5 mb-3">
                <FiCheckCircle className="w-4 h-4" /> Strengths
              </h3>
              <ul className="space-y-1.5 text-sm text-[#1e1b2e] list-disc list-inside">
                {toList(analysis.strengths).map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-sm font-bold text-rose-700 flex items-center gap-1.5 mb-3">
                <FiAlertTriangle className="w-4 h-4" /> Areas to Improve
              </h3>
              <ul className="space-y-1.5 text-sm text-[#1e1b2e] list-disc list-inside">
                {toList(analysis.weaknesses).map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          {questionItems.length > 0 && (
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-sm font-bold text-[#1e1b2e] mb-3">Suggested Interview Questions</h3>
              <ol className="space-y-2 text-sm text-[#64607d] list-decimal list-inside">
                {questionItems.map((q, i) => (
                  <li key={i}>{q}</li>
                ))}
              </ol>
            </div>
          )}
        </div>
      ) : (
        <div className="glass-card rounded-2xl p-10 text-center text-[#64607d] text-sm">
          Upload a resume and click <strong className="text-violet-700">Analyze with AI</strong> to see your personalized Gemini evaluation.
        </div>
      )}
    </div>
  );
}
