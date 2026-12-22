import { useEffect, useState } from "react";
import { Alert, PageHeader, Spinner } from "../../components/UI";
import { getCandidateProfile, updateCandidateProfile } from "../../services/candidateService";
import { getErrorMessage } from "../../services/api";

export default function CandidateProfilePage() {
  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    college: "",
    degree: "",
    branch: "",
    graduation_year: "",
    experience: "",
    skills: "",
    availability: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({ type: "success", message: "" });

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await getCandidateProfile();
        const p = data.data;
        setForm({
          full_name: p.full_name || "",
          phone: p.phone || "",
          college: p.college || "",
          degree: p.degree || "",
          branch: p.branch || "",
          graduation_year: p.graduation_year || "",
          experience: p.experience || "",
          skills: Array.isArray(p.skills) ? p.skills.join(", ") : p.skills || "",
          availability: p.availability || "",
        });
      } catch (err) {
        setAlert({ type: "error", message: getErrorMessage(err) });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setAlert({ type: "success", message: "" });
    try {
      const payload = {
        ...form,
        graduation_year: form.graduation_year ? Number(form.graduation_year) : null,
        skills: form.skills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      };
      await updateCandidateProfile(payload);
      setAlert({ type: "success", message: "Profile updated successfully." });
    } catch (err) {
      setAlert({ type: "error", message: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner text="Loading profile..." />;

  return (
    <div>
      <PageHeader title="Candidate Profile" subtitle="Keep your profile updated so recruiters can evaluate you easily." />
      <Alert type={alert.type} message={alert.message} onClose={() => setAlert({ ...alert, message: "" })} />

      <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6 space-y-5 max-w-3xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">Full Name</label>
            <input className="input-field" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Phone</label>
            <input className="input-field" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">College / University</label>
            <input className="input-field" value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Degree</label>
            <input className="input-field" value={form.degree} onChange={(e) => setForm({ ...form, degree: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Branch / Major</label>
            <input className="input-field" value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Graduation Year</label>
            <input type="number" className="input-field" value={form.graduation_year} onChange={(e) => setForm({ ...form, graduation_year: e.target.value })} />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1.5">Skills (comma separated)</label>
          <input className="input-field" placeholder="React, Node.js, PostgreSQL, Python" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1.5">Experience Summary</label>
          <textarea rows={3} className="input-field" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1.5">Availability</label>
          <input className="input-field" placeholder="Weekdays 10 AM – 6 PM IST" value={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.value })} />
        </div>
        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary px-6 py-2.5 text-sm">
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </form>
    </div>
  );
}
