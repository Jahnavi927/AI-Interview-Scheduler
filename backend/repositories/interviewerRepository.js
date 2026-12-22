const supabase = require("../config/supabase");

const getInterviewerByUserId = async (userId) => {
  const { data, error } = await supabase
    .from("interviewers")
    .select(`
      id,
      user_id,
      department,
      availability,
      users (
        id,
        name,
        email,
        role
      )
    `)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw error;
  return data;
};

const getInterviewerById = async (interviewerId) => {
  const { data, error } = await supabase
    .from("interviewers")
    .select(`
      id,
      user_id,
      department,
      availability,
      users (
        id,
        name,
        email,
        role
      )
    `)
    .eq("id", interviewerId)
    .maybeSingle();

  if (error) throw error;
  return data;
};

const createInterviewer = async (userId) => {
  const { data, error } = await supabase
    .from("interviewers")
    .insert([{ user_id: userId }])
    .select()
    .single();

  if (error) throw error;
  return data;
};

const updateInterviewerProfile = async (userId, updateData) => {
  const { data, error } = await supabase
    .from("interviewers")
    .update(updateData)
    .eq("user_id", userId)
    .select(`
      id,
      user_id,
      department,
      availability,
      users (
        id,
        name,
        email,
        role
      )
    `)
    .single();

  if (error) throw error;
  return data;
};

const getAllInterviewers = async () => {
  const { data, error } = await supabase
    .from("interviewers")
    .select(`
      id,
      user_id,
      department,
      availability,
      users (
        id,
        name,
        email,
        role
      )
    `);

  if (error) throw error;
  return data || [];
};

module.exports = {
  getInterviewerByUserId,
  getInterviewerById,
  createInterviewer,
  updateInterviewerProfile,
  getAllInterviewers,
};
