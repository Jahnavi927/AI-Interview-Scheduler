import { useEffect, useState } from "react";
import { FiUsers } from "react-icons/fi";
import { Alert, Badge, EmptyState, Modal, PageHeader, Spinner } from "../../components/UI";
import { getCandidateById, getCandidates } from "../../services/recruiterService";
import { getErrorMessage } from "../../services/api";

export default function RecruiterCandidatesPage() {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await getCandidates();
        setCandidates(data.data || []);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const openDetail = async (id) => {
    setDetailLoading(true);
    try {
      const { data } = await getCandidateById(id);
      setSelected(data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Candidate Directory"
        subtitle="Browse registered candidates and inspect their Gemini AI resume evaluations."
      />
      <Alert type="error" message={error} onClose={() => setError("")} />

      {loading ? (
        <Spinner text="Loading candidates..." />
      ) : candidates.length === 0 ? (
        <EmptyState icon={FiUsers} title="No candidates found" description="Registered candidates will appear here." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {candidates.map((c) => (
            <div key={c.id} className="glass-card rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-[#1e1b2e]">{c.full_name || "Unnamed Candidate"}</h3>
                    <p className="text-xs text-[#64607d]">{c.email}</p>
                  </div>
                  {c.resume_score != null && (
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-violet-100 text-violet-800">
                      {c.resume_score}/100
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#64607d] mt-2">
                  {[c.degree, c.branch, c.college].filter(Boolean).join(" · ") || "Education not set"}
                </p>
                {c.recommended_role && (
                  <p className="text-xs font-medium text-cyan-700 mt-2">AI Match: {c.recommended_role}</p>
                )}
              </div>
              <button
                onClick={() => openDetail(c.id)}
                className="w-full py-2 rounded-xl text-xs font-semibold bg-violet-50 text-violet-700 hover:bg-violet-100"
              >
                {detailLoading ? "Loading..." : "View Profile & AI Report"}
              </button>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.full_name || selected?.user?.name || "Candidate Profile"}
        maxWidth="max-w-2xl"
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 text-xs bg-violet-50/60 p-4 rounded-xl">
              <p><span className="text-slate-500">Email:</span> {selected.user?.email || "—"}</p>
              <p><span className="text-slate-500">Phone:</span> {selected.phone || "—"}</p>
              <p><span className="text-slate-500">College:</span> {selected.college || "—"}</p>
              <p><span className="text-slate-500">Graduation:</span> {selected.graduation_year || "—"}</p>
            </div>

            {Array.isArray(selected.skills) && selected.skills.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Skills</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selected.skills.map((s) => (
                    <Badge key={s}>{s}</Badge>
                  ))}
                </div>
              </div>
            )}

            {selected.analysis ? (
              <div className="space-y-3 pt-3 border-t border-violet-100">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-[#1e1b2e]">Gemini AI Resume Analysis</h4>
                  <Badge>{selected.analysis.resume_score}/100</Badge>
                </div>
                <p className="text-[#64607d]">{selected.analysis.summary}</p>
                {selected.analysis.recommended_role && (
                  <p className="text-xs font-semibold text-cyan-700">
                    Recommended Role: {selected.analysis.recommended_role}
                  </p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs font-semibold text-emerald-700 mb-1">Strengths</p>
                    <ul className="list-disc list-inside text-xs text-[#64607d] space-y-1">
                      {(selected.analysis.strengths || []).map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-rose-700 mb-1">Weaknesses</p>
                    <ul className="list-disc list-inside text-xs text-[#64607d] space-y-1">
                      {(selected.analysis.weaknesses || []).map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#64607d] italic pt-2">No AI resume analysis generated yet.</p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
