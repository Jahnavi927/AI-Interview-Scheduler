import { useEffect, useState } from "react";
import { FiAward, FiPlus } from "react-icons/fi";
import { Alert, Badge, EmptyState, Modal, PageHeader, Spinner, formatDateTime } from "../../components/UI";
import { createOffer, getRecruiterOffers } from "../../services/offerService";
import { getRecruiterApplications } from "../../services/recruiterService";
import { getErrorMessage } from "../../services/api";

const EMPTY_OFFER = {
  application_id: "",
  company_name: "",
  compensation: "",
  currency: "INR",
  joining_date: "",
  details: "",
};

export default function RecruiterOffersPage() {
  const [offers, setOffers] = useState([]);
  const [eligibleApps, setEligibleApps] = useState([]);
  const [migrationRequired, setMigrationRequired] = useState(false);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_OFFER);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({ type: "success", message: "" });

  const load = async () => {
    setLoading(true);
    try {
      const [offRes, appRes] = await Promise.all([
        getRecruiterOffers(),
        getRecruiterApplications(),
      ]);
      setOffers(offRes.data.data || []);
      setMigrationRequired(Boolean(offRes.data.migrationRequired));
      const allApps = appRes.data.data || [];
      setEligibleApps(
        allApps.filter((a) => ["Selected", "Offer Sent", "Shortlisted"].includes(a.status))
      );
    } catch (err) {
      setAlert({ type: "error", message: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openModal = () => {
    setFormError("");
    setForm({
      ...EMPTY_OFFER,
      application_id: eligibleApps[0]?.id || "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setSaving(true);
    try {
      await createOffer(form);
      setAlert({ type: "success", message: "Offer sent to candidate!" });
      setModalOpen(false);
      load();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Offer Management"
        subtitle="Create, send, and track formal offers for selected candidates."
        action={
          <button
            onClick={openModal}
            className="btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-sm"
          >
            <FiPlus className="w-4 h-4" /> Create Offer
          </button>
        }
      />
      <Alert type={alert.type} message={alert.message} onClose={() => setAlert({ ...alert, message: "" })} />

      {migrationRequired && (
        <Alert
          type="error"
          message="Offer management requires running backend/migrations/001_wen_upgrade.sql in your Supabase SQL Editor."
        />
      )}

      {loading ? (
        <Spinner text="Loading offers..." />
      ) : offers.length === 0 ? (
        <EmptyState
          icon={FiAward}
          title="No offers sent yet"
          description="Select a candidate in Applications, then click Create Offer to send compensation and joining details."
          action={
            eligibleApps.length > 0 && (
              <button onClick={openModal} className="btn-primary px-4 py-2 text-sm">
                Send First Offer
              </button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {offers.map((o) => {
            const name = o.candidates?.full_name || o.candidates?.users?.name || o.candidates?.users?.email || "Candidate";
            return (
              <div key={o.id} className="glass-card rounded-2xl p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-[#1e1b2e]">{name}</h3>
                    <p className="text-xs text-[#64607d]">
                      {o.jobs?.title} {o.company_name ? `· ${o.company_name}` : ""}
                    </p>
                  </div>
                  <Badge status={o.status} />
                </div>
                <div className="flex items-center justify-between text-sm bg-violet-50/70 rounded-xl px-4 py-2.5">
                  <span className="font-bold text-violet-800">{o.currency} {o.compensation}</span>
                  <span className="text-xs text-[#64607d]">Join: {o.joining_date || "TBD"}</span>
                </div>
                {o.details && <p className="text-xs text-[#64607d] line-clamp-2">{o.details}</p>}
                <p className="text-[11px] text-slate-400">
                  Sent {formatDateTime(o.created_at)}
                  {o.responded_at ? ` · Responded ${formatDateTime(o.responded_at)}` : ""}
                </p>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create & Send Formal Offer">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Alert type="error" message={formError} onClose={() => setFormError("")} />
          {eligibleApps.length === 0 && (
            <Alert type="error" message="No selected candidates yet. Click Hire Candidate on an application first." />
          )}
          <div>
            <label className="block text-xs font-semibold mb-1.5">Candidate / Application *</label>
            <select
              required
              className="input-field"
              value={form.application_id}
              onChange={(e) => setForm({ ...form, application_id: e.target.value })}
            >
              <option value="">Select candidate...</option>
              {eligibleApps.map((a) => (
                <option key={a.id} value={a.id}>
                  {(a.candidates?.full_name || a.candidates?.users?.name || a.candidates?.users?.email)} — {a.jobs?.title} ({a.status})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Company Name</label>
            <input
              className="input-field"
              placeholder="e.g., Acme Corp"
              value={form.company_name}
              onChange={(e) => setForm({ ...form, company_name: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Currency</label>
              <select
                className="input-field"
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
              >
                <option value="INR">INR</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-semibold mb-1.5">Compensation *</label>
              <input
                required
                className="input-field"
                placeholder="12,00,000 / year"
                value={form.compensation}
                onChange={(e) => setForm({ ...form, compensation: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Proposed Joining Date</label>
            <input
              type="date"
              className="input-field"
              value={form.joining_date}
              onChange={(e) => setForm({ ...form, joining_date: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Offer Details / Notes</label>
            <textarea
              rows={3}
              className="input-field"
              placeholder="Benefits, probation period, remote policy, next steps..."
              value={form.details}
              onChange={(e) => setForm({ ...form, details: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-violet-100">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl text-sm text-slate-600 hover:bg-slate-100">
              Cancel
            </button>
            <button type="submit" disabled={saving || eligibleApps.length === 0} className="btn-primary px-5 py-2 text-sm">
              {saving ? "Sending..." : "Send Offer"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
