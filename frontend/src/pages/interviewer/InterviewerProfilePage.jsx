import { useEffect, useState } from "react";
import { Alert, PageHeader, Spinner } from "../../components/UI";
import { getInterviewerProfile, updateInterviewerProfile } from "../../services/interviewerService";
import { getErrorMessage } from "../../services/api";

export default function InterviewerProfilePage() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ department: "", availability: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({ type: "success", message: "" });

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await getInterviewerProfile();
        setProfile(data.data);
        setForm({
          department: data.data?.department || "",
          availability: data.data?.availability || "",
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
    try {
      const { data } = await updateInterviewerProfile(form);
      setProfile(data.data);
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
      <PageHeader
        title="Interviewer Profile"
        subtitle="Set your department and availability so recruiters can assign relevant interviews."
      />
      <Alert type={alert.type} message={alert.message} onClose={() => setAlert({ ...alert, message: "" })} />

      <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6 space-y-4 max-w-xl">
        <div className="p-4 rounded-xl bg-violet-50/70 text-sm">
          <p className="font-bold text-[#1e1b2e]">{profile?.users?.name}</p>
          <p className="text-xs text-[#64607d]">{profile?.users?.email}</p>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1.5">Department / Expertise</label>
          <input
            className="input-field"
            placeholder="Backend Engineering, Product, ML..."
            value={form.department}
            onChange={(e) => setForm({ ...form, department: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1.5">Availability</label>
          <textarea
            rows={3}
            className="input-field"
            placeholder="Mon–Fri, 2 PM – 6 PM IST"
            value={form.availability}
            onChange={(e) => setForm({ ...form, availability: e.target.value })}
          />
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
