import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../../layouts/AuthLayout";
import { Alert } from "../../components/UI";
import { useAuth } from "../../context/AuthContext";
import { getErrorMessage } from "../../services/api";

const ROLES = [
  { value: "candidate", label: "Candidate", desc: "Apply & track interviews" },
  { value: "recruiter", label: "Recruiter", desc: "Post jobs & schedule" },
  { value: "interviewer", label: "Interviewer", desc: "Evaluate candidates" },
];

export default function RegisterPage() {
  const { register, login, getHomePath } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "candidate",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register(form);
      const user = await login({ email: form.email, password: form.password });
      navigate(getHomePath(user.role), { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Registration failed."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Create your account" subtitle="Join Wen? as a candidate, recruiter, or interviewer">
      <Alert type="error" message={error} onClose={() => setError("")} />
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#1e1b2e] mb-1.5">I am a</label>
          <div className="grid grid-cols-3 gap-2">
            {ROLES.map((r) => (
              <button
                key={r.value}
                type="button"
                onClick={() => setForm({ ...form, role: r.value })}
                className={`p-2.5 rounded-xl border text-center transition-all ${
                  form.role === r.value
                    ? "bg-violet-50 border-violet-500 text-violet-800 shadow-xs"
                    : "bg-white/70 border-violet-100 text-[#64607d] hover:border-violet-300"
                }`}
              >
                <span className="block text-xs font-semibold">{r.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#1e1b2e] mb-1.5">Full Name</label>
          <input
            type="text"
            required
            className="input-field"
            placeholder="Alex Rivera"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#1e1b2e] mb-1.5">Email</label>
          <input
            type="email"
            required
            className="input-field"
            placeholder="alex@example.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#1e1b2e] mb-1.5">Password</label>
          <input
            type="password"
            required
            minLength={8}
            className="input-field"
            placeholder="Minimum 8 characters"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </div>
        <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5 text-sm">
          {submitting ? "Creating account..." : "Create account"}
        </button>
      </form>
      <p className="text-center text-sm text-[#64607d] mt-5">
        Already have an account?{" "}
        <Link to="/login" className="text-violet-700 font-semibold hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
