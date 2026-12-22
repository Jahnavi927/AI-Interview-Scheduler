import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../../layouts/AuthLayout";
import { Alert } from "../../components/UI";
import { useAuth } from "../../context/AuthContext";
import { getErrorMessage } from "../../services/api";

export default function LoginPage() {
  const { login, getHomePath } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const user = await login(form);
      navigate(getHomePath(user.role), { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Invalid email or password."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to continue to your Wen? workspace">
      <Alert type="error" message={error} onClose={() => setError("")} />
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#1e1b2e] mb-1.5">Email</label>
          <input
            type="email"
            required
            className="input-field"
            placeholder="you@company.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#1e1b2e] mb-1.5">Password</label>
          <input
            type="password"
            required
            className="input-field"
            placeholder="••••••••"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </div>
        <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5 text-sm">
          {submitting ? "Signing in..." : "Sign in"}
        </button>
      </form>
      <p className="text-center text-sm text-[#64607d] mt-5">
        New to Wen??{" "}
        <Link to="/register" className="text-violet-700 font-semibold hover:underline">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
