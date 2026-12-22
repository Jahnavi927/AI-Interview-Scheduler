import { useEffect, useState } from "react";
import { FiUsers } from "react-icons/fi";
import { Alert, EmptyState, PageHeader, Spinner } from "../../components/UI";
import { getInterviewers } from "../../services/recruiterService";
import { getErrorMessage } from "../../services/api";

export default function RecruiterInterviewersPage() {
  const [interviewers, setInterviewers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await getInterviewers();
        setInterviewers(data.data || []);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div>
      <PageHeader
        title="Interviewer Directory"
        subtitle="Available panel members you can assign when scheduling interviews."
      />
      <Alert type="error" message={error} onClose={() => setError("")} />

      {loading ? (
        <Spinner text="Loading interviewers..." />
      ) : interviewers.length === 0 ? (
        <EmptyState
          icon={FiUsers}
          title="No interviewers yet"
          description="Interviewers will appear here as soon as they register."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {interviewers.map((iv) => (
            <div key={iv.id} className="glass-card rounded-2xl p-5 flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-violet-200 to-cyan-200 text-violet-900 font-bold flex items-center justify-center shrink-0">
                {(iv.users?.name || "I").charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-bold text-[#1e1b2e] truncate">{iv.users?.name}</h3>
                <p className="text-xs text-[#64607d] truncate">{iv.users?.email}</p>
                {iv.department && (
                  <p className="text-xs font-medium text-violet-700 mt-1.5">{iv.department}</p>
                )}
                {iv.availability && (
                  <p className="text-xs text-slate-500 mt-1">{iv.availability}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
