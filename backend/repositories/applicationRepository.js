const supabase = require("../config/supabase");

/**
 * Create Application
 */
const createApplication = async (applicationData) => {
  const { data, error } = await supabase
    .from("applications")
    .insert([applicationData])
    .select()
    .single();

  if (error) throw error;
  return data;
};

/**
 * Get Application By ID
 */
const getApplicationById = async (applicationId) => {
  const { data, error } = await supabase
    .from("applications")
    .select("*")
    .eq("id", applicationId)
    .maybeSingle();

  if (error) throw error;
  return data;
};

/**
 * Check Existing Application
 */
const getApplicationByCandidateAndJob = async (candidateId, jobId) => {
  const { data, error } = await supabase
    .from("applications")
    .select("*")
    .eq("candidate_id", candidateId)
    .eq("job_id", jobId)
    .maybeSingle();

  if (error) throw error;
  return data;
};

/**
 * Get Applications By Candidate (enriched with job info)
 */
const getApplicationsByCandidate = async (candidateId) => {
  const { data, error } = await supabase
    .from("applications")
    .select(`
      *,
      jobs (
        id,
        title,
        department,
        location,
        employment_type,
        status,
        recruiter_id
      )
    `)
    .eq("candidate_id", candidateId)
    .order("applied_at", { ascending: false });

  if (error) throw error;
  return data || [];
};

/**
 * Get Applications By Job (enriched with candidate + user email + resume analysis)
 */
const getApplicationsByJob = async (jobId) => {
  const { data: apps, error } = await supabase
    .from("applications")
    .select(`
      *,
      candidates (
        id,
        user_id,
        full_name,
        phone,
        college,
        degree,
        branch,
        graduation_year,
        skills,
        experience,
        resume_url,
        users (
          id,
          name,
          email
        )
      ),
      jobs (
        id,
        title,
        department,
        location,
        recruiter_id
      )
    `)
    .eq("job_id", jobId)
    .order("applied_at", { ascending: false });

  if (error) throw error;
  return apps || [];
};

/**
 * Get All Applications for a Recruiter's Jobs
 */
const getApplicationsByRecruiter = async (recruiterId) => {
  const { data: jobs, error: jobErr } = await supabase
    .from("jobs")
    .select("id")
    .eq("recruiter_id", recruiterId);

  if (jobErr) throw jobErr;
  if (!jobs || jobs.length === 0) return [];

  const jobIds = jobs.map((j) => j.id);
  const { data: apps, error } = await supabase
    .from("applications")
    .select(`
      *,
      candidates (
        id,
        user_id,
        full_name,
        phone,
        college,
        degree,
        branch,
        graduation_year,
        skills,
        resume_url,
        users (
          id,
          name,
          email
        )
      ),
      jobs (
        id,
        title,
        department,
        location,
        employment_type,
        status,
        recruiter_id
      )
    `)
    .in("job_id", jobIds)
    .order("applied_at", { ascending: false });

  if (error) throw error;
  return apps || [];
};

/**
 * Update Application
 */
const updateApplication = async (applicationId, updateData) => {
  const { data, error } = await supabase
    .from("applications")
    .update({
      ...updateData,
      updated_at: new Date().toISOString(),
    })
    .eq("id", applicationId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

/**
 * Update Application Status
 */
const updateApplicationStatus = async (applicationId, status, extra = {}) => {
  const { data, error } = await supabase
    .from("applications")
    .update({
      status,
      ...extra,
      updated_at: new Date().toISOString(),
    })
    .eq("id", applicationId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

/**
 * Delete Application
 */
const deleteApplication = async (applicationId) => {
  const { error } = await supabase
    .from("applications")
    .delete()
    .eq("id", applicationId);

  if (error) throw error;
  return true;
};

module.exports = {
  createApplication,
  getApplicationById,
  getApplicationByCandidateAndJob,
  getApplicationsByCandidate,
  getApplicationsByJob,
  getApplicationsByRecruiter,
  updateApplication,
  updateApplicationStatus,
  deleteApplication,
};
