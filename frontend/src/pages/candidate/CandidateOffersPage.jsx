import { useEffect, useState } from "react";
import { FiAward, FiCheck, FiX } from "react-icons/fi";
import { Alert, Badge, EmptyState, PageHeader, Spinner, formatDateTime } from "../../components/UI";
import { getCandidateOffers, respondToOffer } from "../../services/offerService";
import { getErrorMessage } from "../../services/api";

export default function CandidateOffersPage() {
  const [offers, setOffers] = useState([]);
  const [migrationRequired, setMigrationRequired] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [alert, setAlert] = useState({ type: "success", message: "" });

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await getCandidateOffers();
      setOffers(data.data || []);
      setMigrationRequired(Boolean(data.migrationRequired));
    } catch (err) {
      setAlert({ type: "error", message: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleRespond = async (id, decision) => {
    setBusyId(id);
    setAlert({ type: "success", message: "" });
    try {
      await respondToOffer(id, decision);
      setAlert({ type: "success", message: `Offer ${decision.toLowerCase()} successfully!` });
      load();
    } catch (err) {
      setAlert({ type: "error", message: getErrorMessage(err) });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <PageHeader
        title="My Offers"
        subtitle="Review formal job offers, compensation details, and respond directly."
      />
      <Alert type={alert.type} message={alert.message} onClose={() => setAlert({ ...alert, message: "" })} />

      {migrationRequired && (
        <Alert
          type="error"
          message="Offer management requires running backend/migrations/001_wen_upgrade.sql in your Supabase SQL Editor."
        />
      )}

      {loading ? (
        <Spinner text="Loading your offers..." />
      ) : offers.length === 0 ? (
        <EmptyState
          icon={FiAward}
          title="No formal offers yet"
          description="When a recruiter sends you an official offer, it will appear here for review and acceptance."
        />
      ) : (
        <div className="space-y-4">
          {offers.map((offer) => (
            <div key={offer.id} className="glass-card rounded-2xl p-6 space-y-4 border border-violet-100">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold text-[#1e1b2e]">
                      {offer.jobs?.title || "Position"}
                    </h3>
                    <Badge status={offer.status} />
                  </div>
                  <p className="text-sm text-[#64607d] mt-0.5">
                    {offer.company_name || offer.jobs?.department || "Hiring Team"}
                    {offer.jobs?.location ? ` · ${offer.jobs.location}` : ""}
                  </p>
                </div>
                <p className="text-xs text-slate-400">Sent {formatDateTime(offer.created_at)}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-xl bg-violet-50/70 border border-violet-100">
                  <p className="text-xs text-slate-500 font-medium">Offered Compensation</p>
                  <p className="text-xl font-extrabold text-violet-800 mt-0.5 font-display">
                    {offer.currency} {offer.compensation}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-cyan-50/70 border border-cyan-100">
                  <p className="text-xs text-slate-500 font-medium">Joining Date</p>
                  <p className="text-xl font-extrabold text-cyan-800 mt-0.5 font-display">
                    {offer.joining_date || "To be finalized"}
                  </p>
                </div>
              </div>

              {offer.details && (
                <div className="text-sm text-[#1e1b2e] bg-white/80 rounded-xl p-4 border border-violet-100/70 whitespace-pre-line">
                  {offer.details}
                </div>
              )}

              {offer.status === "Pending" ? (
                <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-violet-100">
                  <button
                    disabled={busyId === offer.id}
                    onClick={() => handleRespond(offer.id, "Declined")}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-rose-700 bg-rose-50 border border-rose-200 hover:bg-rose-100 disabled:opacity-50"
                  >
                    <FiX className="w-4 h-4" /> Decline Offer
                  </button>
                  <button
                    disabled={busyId === offer.id}
                    onClick={() => handleRespond(offer.id, "Accepted")}
                    className="btn-primary inline-flex items-center gap-1.5 px-5 py-2 text-sm"
                  >
                    <FiCheck className="w-4 h-4" /> Accept Offer
                  </button>
                </div>
              ) : (
                <p className="text-xs text-[#64607d] pt-2 border-t border-violet-100">
                  Responded on {formatDateTime(offer.responded_at || offer.updated_at)}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
