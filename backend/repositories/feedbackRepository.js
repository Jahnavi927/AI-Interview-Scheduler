const supabase = require("../config/supabase");

const createFeedback = async (feedbackData) => {
  const { data, error } = await supabase
    .from("feedback")
    .insert([feedbackData])
    .select()
    .single();

  if (error) throw error;
  return data;
};

const getFeedbackByInterviewId = async (interviewId) => {
  const { data, error } = await supabase
    .from("feedback")
    .select(`
      *,
      interviewers (
        id,
        department,
        users (
          id,
          name,
          email
        )
      )
    `)
    .eq("interview_id", interviewId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
};

const getFeedbackByInterviewAndInterviewer = async (interviewId, interviewerId) => {
  const { data, error } = await supabase
    .from("feedback")
    .select("*")
    .eq("interview_id", interviewId)
    .eq("interviewer_id", interviewerId)
    .maybeSingle();

  if (error) throw error;
  return data;
};

const getFeedbackByInterviewer = async (interviewerId) => {
  const { data, error } = await supabase
    .from("feedback")
    .select("*")
    .eq("interviewer_id", interviewerId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
};

const getFeedbackByInterviewIds = async (interviewIds) => {
  if (!interviewIds || interviewIds.length === 0) return [];
  const { data, error } = await supabase
    .from("feedback")
    .select(`
      *,
      interviewers (
        id,
        department,
        users (
          id,
          name,
          email
        )
      )
    `)
    .in("interview_id", interviewIds)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
};

const updateFeedback = async (feedbackId, updateData) => {
  const { data, error } = await supabase
    .from("feedback")
    .update(updateData)
    .eq("id", feedbackId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

module.exports = {
  createFeedback,
  getFeedbackByInterviewId,
  getFeedbackByInterviewAndInterviewer,
  getFeedbackByInterviewer,
  getFeedbackByInterviewIds,
  updateFeedback,
};
