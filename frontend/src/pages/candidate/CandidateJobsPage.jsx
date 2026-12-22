import { useEffect, useState } from "react";
import { FiSearch, FiMapPin, FiBriefcase, FiCheck } from "react-icons/fi";
import { Alert, Badge, EmptyState, Modal, PageHeader, Spinner } from "../../components/UI";
import { applyForJob, getMyApplications, getOpenJobs } from "../../services/candidateService";
import { getErrorMessage } from "../../services/api";

export default function CandidateJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [appliedIds, setAppliedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedJob, setSelectedJob] = useState(null);
  const [applying, setApplying] = useState(false);
  const [alert, setAlert] = useState({ type: "success", message: "" });

  const loadJobs = async (query = "") => {
    setLoading(true);
    try {
      const [jobsRes, appsRes] = await Promise.all([
        getOpenJobs(query ? { search: query } : {}),
        getMyApplications(),
      ]);
      setJobs(jobsRes.data.data || []);
      const ids = new Set((appsRes.data.data || []).map((a) => a.job_id));
      setAppliedIds(ids);
    } catch (err) {
      setAlert({ type: "error", message: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const handleApply = async (jobId) => {
    setApplying(true);
    setAlert({ type: "success", message: "" });
    try {
      await applyForJob(jobId);
      setAppliedIds((prev) => new Set(prev).add(jobId));
      setAlert({ type: "success", message: "Application submitted successfully!" });
      setSelectedJob(null);
    } catch (err) {
      setAlert({ type: "error", message: getErrorMessage(err) });
    } finally {
      setApplying(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Browse Open Jobs"
        subtitle="Explore opportunities and apply directly with your Wen? profile."
      />
      <Alert
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ ...alert, message: "" })}
      />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          loadJobs(search);
        }}
        className="glass-card rounded-2xl p-3 flex flex-col sm:flex-row gap-2 mb-6"
      >
        <div className="relative flex-1">
          <FiSearch className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            className="input-field pl-10 border-0 bg-transparent focus:shadow-none"
            placeholder="Search by title, department, or keyword..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button type="submit" className="btn-primary px-5 py-2.5 text-sm">
          Search
        </button>
      </form>

      {loading ? (
        <Spinner text="Loading open roles..." />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={FiBriefcase}
          title="No open jobs found"
          description="Try clearing your search filter or check back soon for new openings."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {jobs.map((job) => {
            const isApplied = appliedIds.has(job.id);
            return (
              <div
                key={job.id}
                className="glass-card rounded-2xl p-5 flex flex-col justify-between gap-4 hover:shadow-lg transition-shadow"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-[#1e1b2e]">{job.title}</h3>
                    <Badge status={job.status} />
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#64607d] mt-2">
                    {job.department && <span>{job.department}</span>}
                    {job.location && (
                      <span className="inline-flex items-center gap-1">
                        <FiMapPin className="w-3.5 h-3.5" /> {job.location}
                      </span>
                    )}
                    {job.employment_type && <span>{job.employment_type}</span>}
                  </div>
                  <p className="text-sm text-[#64607d] mt-3 line-clamp-2">{job.description}</p>
                  {Array.isArray(job.required_skills) && job.required_skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {job.required_skills.slice(0, 5).map((skill) => (
                        <span
                          key={skill}
                          className="text-[11px] px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 border border-violet-100"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-violet-100/80">
                  <button
                    onClick={() => setSelectedJob(job)}
                    className="text-sm font-semibold text-violet-700 hover:underline"
                  >
                    View details
                  </button>
                  {isApplied ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
                      <FiCheck className="w-3.5 h-3.5" /> Applied
                    </span>
                  ) : (
                    <button
                      onClick={() => handleApply(job.id)}
                      disabled={applying}
                      className="btn-primary px-4 py-2 text-xs"
                    >
                      Apply now
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(selectedJob)}
        onClose={() => setSelectedJob(null)}
        title={selectedJob?.title || "Job Details"}
        maxWidth="max-w-xl"
      >
        {selectedJob && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2 text-xs">
              {selectedJob.department && <Badge>{selectedJob.department}</Badge>}
              {selectedJob.location && <Badge>{selectedJob.location}</Badge>}
              {selectedJob.employment_type && <Badge>{selectedJob.employment_type}</Badge>}
              {selectedJob.experience_required != null && (
                <Badge>{selectedJob.experience_required}+ yrs exp</Badge>
              )}
            </div>
            {(selectedJob.salary_min || selectedJob.salary_max) && (
              <p className="text-sm font-medium text-[#1e1b2e]">
                Salary Range: {selectedJob.salary_min ?? "—"} – {selectedJob.salary_max ?? "—"}
              </p>
            )}
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Description
              </h4>
              <p className="text-sm text-[#1e1b2e] whitespace-pre-line">{selectedJob.description}</p>
            </div>
            {Array.isArray(selectedJob.required_skills) && selectedJob.required_skills.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Required Skills
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedJob.required_skills.map((skill) => (
                    <span
                      key={skill}
                      className="text-xs px-2.5 py-1 rounded-full bg-cyan-50 text-cyan-800 border border-cyan-100"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
            <div className="pt-4 border-t border-violet-100 flex justify-end gap-2">
              <button
                onClick={() => setSelectedJob(null)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                Close
              </button>
              {!appliedIds.has(selectedJob.id) && (
                <button
                  onClick={() => handleApply(selectedJob.id)}
                  disabled={applying}
                  className="btn-primary px-5 py-2 text-sm"
                >
                  {applying ? "Submitting..." : "Apply for this role"}
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
