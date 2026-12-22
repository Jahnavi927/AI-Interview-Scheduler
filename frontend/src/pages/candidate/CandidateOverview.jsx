import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiBriefcase,
  FiCalendar,
  FiCpu,
  FiFileText,
  FiArrowRight,
  FiAward,
  FiCheckCircle,
} from "react-icons/fi";
import {
  Badge,
  PageHeader,
  Spinner,
  StatCard,
  ApplicationTimeline,
  formatDateTime,
} from "../../components/UI";
import {
  getMyApplications,
  getCandidateInterviews,
  getResumeAnalysis,
  getCandidateProfile,
} from "../../services/candidateService";
import { useAuth } from "../../context/AuthContext";

const calcCompletion = (profile) => {
  if (!profile) return 0;
  const fields = [
    profile.full_name,
    profile.phone,
    profile.college,
    profile.degree,
    profile.branch,
    profile.graduation_year,
    Array.isArray(profile.skills) ? profile.skills.length > 0 : profile.skills,
    profile.experience,
    profile.availability,
    profile.resume_url,
  ];
  const filled = fields.filter(Boolean).length;
  return Math.round((filled / fields.length) * 100);
};

export default function CandidateOverview() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [analysis, setAnalysis] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [p, a, iv, ai] = await Promise.allSettled([
          getCandidateProfile(),
          getMyApplications(),
          getCandidateInterviews(),
          getResumeAnalysis(),
        ]);
        if (p.status === "fulfilled") setProfile(p.value.data.data);
        if (a.status === "fulfilled") setApplications(a.value.data.data || []);
        if (iv.status === "fulfilled") setInterviews(iv.value.data.data || []);
        if (ai.status === "fulfilled") setAnalysis(ai.value.data.data);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Spinner text="Loading your dashboard..." />;

  const candidateName = profile?.full_name || user?.name || "Candidate";
  const completion = calcCompletion(profile);
  const activeApps = applications.filter(
    (a) => !["Rejected", "Withdrawn", "Offer Declined"].includes(a.status)
  );
  const upcoming = interviews.filter(
    (i) =>
      ["Scheduled", "Rescheduled"].includes(i.status) &&
      new Date(i.scheduled_at) >= new Date()
  );
  const selectedApps = applications.filter((a) =>
    ["Selected", "Offer Sent", "Offer Accepted", "Hired"].includes(a.status)
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${candidateName}`}
        subtitle="Track your applications, AI resume score, interviews, and hiring updates."
        action={
          <Link
            to="/candidate/jobs"
            className="btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-sm"
          >
            Browse Jobs <FiArrowRight className="w-4 h-4" />
          </Link>
        }
      />

      {/* Celebratory Hiring Announcement Card(s) */}
      {selectedApps.map((app) => {
        const jobTitle = app.jobs?.title || "Position";
        const orgName = app.jobs?.company_name || app.jobs?.department || null;
        const decisionDate = app.decision_at || app.updated_at || app.applied_at;

        return (
          <div
            key={app.id}
            className="rounded-3xl p-6 sm:p-7 border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-cyan-50 shadow-[0_12px_36px_-12px_rgba(16,185,129,0.22)] relative overflow-hidden"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white flex items-center justify-center shrink-0 shadow-lg shadow-emerald-500/25">
                  <FiAward className="w-6 h-6" />
                </div>
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                      Hiring Update
                    </span>
                    <Badge status={app.status} />
                  </div>
                  <h2 className="text-xl font-extrabold text-[#1e1b2e]">
                    Congratulations, {candidateName}!
                  </h2>
                  <p className="text-sm text-[#1e1b2e]">
                    You&apos;ve been selected for{" "}
                    <span className="font-bold text-emerald-800">{jobTitle}</span>
                    {orgName ? (
                      <>
                        {" "}
                        at <span className="font-bold text-emerald-800">{orgName}</span>
                      </>
                    ) : null}
                    .
                  </p>
                  <p className="text-sm text-[#64607d] max-w-2xl">
                    We&apos;re delighted to inform you that the recruitment team has selected you for this position. Your recruiter will contact you regarding the next steps and offer details.
                  </p>
                  <p className="text-xs text-slate-500 pt-1 inline-flex items-center gap-1.5">
                    <FiCheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                    Decision updated: {formatDateTime(decisionDate)}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <Link
                  to="/candidate/offers"
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
                >
                  View Offer Details
                </Link>
                <Link
                  to="/candidate/applications"
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-white border border-emerald-200 text-emerald-800 hover:bg-emerald-50"
                >
                  View Timeline
                </Link>
              </div>
            </div>
          </div>
        );
      })}

      {/* Profile Completion Bar */}
      <div className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        <div className="flex-1">
          <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
            <span className="text-[#1e1b2e]">Profile Completion</span>
            <span className="text-violet-700">{completion}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-violet-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 transition-all"
              style={{ width: `${completion}%` }}
            />
          </div>
        </div>
        {completion < 100 && (
          <Link
            to="/candidate/profile"
            className="text-xs font-semibold text-violet-700 hover:underline shrink-0"
          >
            Complete profile →
          </Link>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Applications"
          value={applications.length}
          sub={`${activeApps.length} active`}
          icon={FiFileText}
          accent="violet"
        />
        <StatCard
          label="Upcoming Interviews"
          value={upcoming.length}
          icon={FiCalendar}
          accent="cyan"
        />
        <StatCard
          label="AI Resume Score"
          value={analysis?.resume_score != null ? `${analysis.resume_score}/100` : "—"}
          icon={FiCpu}
          accent="emerald"
          sub={analysis?.recommended_role || "Upload & analyze resume"}
        />
        <StatCard
          label="Resume Status"
          value={profile?.resume_url ? "Uploaded" : "Missing"}
          icon={FiBriefcase}
          accent={profile?.resume_url ? "emerald" : "amber"}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#1e1b2e]">Upcoming Interviews</h2>
            <Link to="/candidate/interviews" className="text-xs font-semibold text-violet-700 hover:underline">
              View all
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="text-sm text-[#64607d] py-6 text-center">No upcoming interviews scheduled yet.</p>
          ) : (
            <div className="space-y-3">
              {upcoming.slice(0, 4).map((iv) => (
                <div key={iv.id} className="p-3.5 rounded-xl bg-white/75 border border-violet-100 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1e1b2e] truncate">{iv.job_title}</p>
                    <p className="text-xs text-[#64607d]">{iv.round} · {formatDateTime(iv.scheduled_at)}</p>
                  </div>
                  <Badge status={iv.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#1e1b2e]">Latest Application Progress</h2>
            <Link to="/candidate/applications" className="text-xs font-semibold text-violet-700 hover:underline">
              View all
            </Link>
          </div>
          {applications.length === 0 ? (
            <p className="text-sm text-[#64607d] py-6 text-center">You haven&apos;t applied to any jobs yet.</p>
          ) : (
            <div className="space-y-4">
              {applications.slice(0, 3).map((app) => (
                <div key={app.id} className="p-4 rounded-xl bg-white/75 border border-violet-100 space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1e1b2e] truncate">{app.jobs?.title || "Job Role"}</p>
                      <p className="text-xs text-[#64607d]">{app.jobs?.location || "Remote"}</p>
                    </div>
                    <Badge status={app.status} />
                  </div>
                  <ApplicationTimeline status={app.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
