const supabase = require("../config/supabase");

const createInterview = async (interviewData) => {
  const { data, error } = await supabase
    .from("interviews")
    .insert([interviewData])
    .select()
    .single();

  if (error) throw error;
  return data;
};

const getInterviewById = async (interviewId) => {
  const { data, error } = await supabase
    .from("interviews")
    .select("*")
    .eq("id", interviewId)
    .maybeSingle();

  if (error) throw error;
  return data;
};

const getInterviewDetailsById = async (interviewId) => {
  const { data, error } = await supabase
    .from("interview_details")
    .select("*")
    .eq("id", interviewId)
    .maybeSingle();

  if (error) throw error;
  return data;
};

const getInterviewsByRecruiter = async (recruiterId) => {
  const { data, error } = await supabase
    .from("interview_details")
    .select("*")
    .eq("recruiter_id", recruiterId)
    .order("scheduled_at", { ascending: true });

  if (error) throw error;
  return data || [];
};

const getInterviewsByInterviewer = async (interviewerId) => {
  const { data, error } = await supabase
    .from("interview_details")
    .select("*")
    .eq("interviewer_id", interviewerId)
    .order("scheduled_at", { ascending: true });

  if (error) throw error;
  return data || [];
};

const getInterviewsByCandidate = async (candidateId) => {
  const { data, error } = await supabase
    .from("interview_details")
    .select("*")
    .eq("candidate_id", candidateId)
    .order("scheduled_at", { ascending: true });

  if (error) throw error;
  return data || [];
};

const getActiveInterviewsByInterviewer = async (interviewerId, excludeId = null) => {
  let query = supabase
    .from("interviews")
    .select("id, scheduled_at, duration_minutes, status")
    .eq("interviewer_id", interviewerId)
    .in("status", ["Scheduled", "Rescheduled", "In Progress"]);

  if (excludeId) {
    query = query.neq("id", excludeId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
};

const getActiveInterviewsByCandidate = async (candidateId, excludeId = null) => {
  let query = supabase
    .from("interview_details")
    .select("id, scheduled_at, duration_minutes, status")
    .eq("candidate_id", candidateId)
    .in("status", ["Scheduled", "Rescheduled", "In Progress"]);

  if (excludeId) {
    query = query.neq("id", excludeId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
};

const updateInterview = async (interviewId, updateData) => {
  const { data, error } = await supabase
    .from("interviews")
    .update({
      ...updateData,
      updated_at: new Date().toISOString(),
    })
    .eq("id", interviewId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

module.exports = {
  createInterview,
  getInterviewById,
  getInterviewDetailsById,
  getInterviewsByRecruiter,
  getInterviewsByInterviewer,
  getInterviewsByCandidate,
  getActiveInterviewsByInterviewer,
  getActiveInterviewsByCandidate,
  updateInterview,
};
