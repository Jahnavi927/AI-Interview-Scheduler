import { useEffect, useState } from "react";
import { FiPlus, FiEdit2, FiBriefcase } from "react-icons/fi";
import { Alert, Badge, EmptyState, Modal, PageHeader, Spinner } from "../../components/UI";
import { closeJob, createJob, getRecruiterJobs, updateJob } from "../../services/recruiterService";
import { getErrorMessage } from "../../services/api";

const EMPTY_JOB = {
  title: "",
  department: "",
  location: "",
  employment_type: "Full-Time",
  experience_required: 0,
  salary_min: "",
  salary_max: "",
  required_skills: "",
  description: "",
};

export default function RecruiterJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_JOB);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({ type: "success", message: "" });

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await getRecruiterJobs();
      setJobs(data.data || []);
    } catch (err) {
      setAlert({ type: "error", message: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_JOB);
    setModalOpen(true);
  };

  const openEdit = (job) => {
    setEditing(job);
    setForm({
      title: job.title || "",
      department: job.department || "",
      location: job.location || "",
      employment_type: job.employment_type || "Full-Time",
      experience_required: job.experience_required ?? 0,
      salary_min: job.salary_min ?? "",
      salary_max: job.salary_max ?? "",
      required_skills: Array.isArray(job.required_skills) ? job.required_skills.join(", ") : "",
      description: job.description || "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        experience_required: Number(form.experience_required) || 0,
        salary_min: form.salary_min !== "" ? Number(form.salary_min) : null,
        salary_max: form.salary_max !== "" ? Number(form.salary_max) : null,
        required_skills: form.required_skills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      };
      if (editing) {
        await updateJob(editing.id, payload);
        setAlert({ type: "success", message: "Job updated successfully." });
      } else {
        await createJob(payload);
        setAlert({ type: "success", message: "Job posted successfully." });
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setAlert({ type: "error", message: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleCloseJob = async (id) => {
    try {
      await closeJob(id);
      setAlert({ type: "success", message: "Job closed." });
      load();
    } catch (err) {
      setAlert({ type: "error", message: getErrorMessage(err) });
    }
  };

  return (
    <div>
      <PageHeader
        title="Job Postings"
        subtitle="Create, update, and manage your open hiring roles."
        action={
          <button onClick={openCreate} className="btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-sm">
            <FiPlus className="w-4 h-4" /> New Job
          </button>
        }
      />
      <Alert type={alert.type} message={alert.message} onClose={() => setAlert({ ...alert, message: "" })} />

      {loading ? (
        <Spinner text="Loading jobs..." />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={FiBriefcase}
          title="No jobs posted yet"
          description="Create your first job opening so candidates can start applying."
          action={
            <button onClick={openCreate} className="btn-primary px-4 py-2 text-sm">
              Post a Job
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {jobs.map((job) => (
            <div key={job.id} className="glass-card rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-bold text-[#1e1b2e]">{job.title}</h3>
                  <Badge status={job.status} />
                </div>
                <p className="text-xs text-[#64607d] mt-1">
                  {[job.department, job.location, job.employment_type].filter(Boolean).join(" · ") || "General"}
                </p>
                <p className="text-sm text-[#64607d] mt-3 line-clamp-2">{job.description}</p>
              </div>
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-violet-100/80">
                <button
                  onClick={() => openEdit(job)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-violet-50 text-violet-700 hover:bg-violet-100"
                >
                  <FiEdit2 className="w-3.5 h-3.5" /> Edit
                </button>
                {job.status === "Open" && (
                  <button
                    onClick={() => handleCloseJob(job.id)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50"
                  >
                    Close Job
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Job Posting" : "Create Job Posting"}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1.5">Job Title *</label>
              <input required className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Department</label>
              <input className="input-field" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Location</label>
              <input className="input-field" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Employment Type</label>
              <select className="input-field" value={form.employment_type} onChange={(e) => setForm({ ...form, employment_type: e.target.value })}>
                <option value="Full-Time">Full-Time</option>
                <option value="Part-Time">Part-Time</option>
                <option value="Internship">Internship</option>
                <option value="Contract">Contract</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Experience Required (yrs)</label>
              <input type="number" min="0" className="input-field" value={form.experience_required} onChange={(e) => setForm({ ...form, experience_required: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Min Salary</label>
              <input type="number" className="input-field" value={form.salary_min} onChange={(e) => setForm({ ...form, salary_min: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Max Salary</label>
              <input type="number" className="input-field" value={form.salary_max} onChange={(e) => setForm({ ...form, salary_max: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Required Skills (comma separated)</label>
            <input className="input-field" placeholder="React, Node.js, SQL" value={form.required_skills} onChange={(e) => setForm({ ...form, required_skills: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Description *</label>
            <textarea required rows={4} className="input-field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-violet-100">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl text-sm text-slate-600 hover:bg-slate-100">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary px-5 py-2 text-sm">
              {saving ? "Saving..." : editing ? "Save Changes" : "Post Job"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
