const supabase = require("../config/supabase");
const { isMissingTableError } = require("./notificationRepository");

const createOffer = async (payload) => {
  const { data, error } = await supabase
    .from("offers")
    .insert([payload])
    .select()
    .single();

  if (error) {
    if (isMissingTableError(error)) {
      const err = new Error(
        "The offers table is not set up yet. Please run backend/migrations/001_wen_upgrade.sql in Supabase SQL Editor."
      );
      err.statusCode = 503;
      throw err;
    }
    throw error;
  }
  return data;
};

const getOfferById = async (offerId) => {
  const { data, error } = await supabase
    .from("offers")
    .select(`
      *,
      jobs (id, title, department, location, recruiter_id),
      candidates (id, user_id, full_name, users (id, name, email))
    `)
    .eq("id", offerId)
    .maybeSingle();

  if (error) {
    if (isMissingTableError(error)) return null;
    throw error;
  }
  return data;
};

const getOffersByRecruiter = async (recruiterId) => {
  const { data, error } = await supabase
    .from("offers")
    .select(`
      *,
      jobs (id, title, department, location),
      candidates (id, user_id, full_name, users (id, name, email))
    `)
    .eq("recruiter_id", recruiterId)
    .order("created_at", { ascending: false });

  if (error) {
    if (isMissingTableError(error)) return { rows: [], migrationRequired: true };
    throw error;
  }
  return { rows: data || [], migrationRequired: false };
};

const getOffersByCandidate = async (candidateId) => {
  const { data, error } = await supabase
    .from("offers")
    .select(`
      *,
      jobs (id, title, department, location, employment_type)
    `)
    .eq("candidate_id", candidateId)
    .order("created_at", { ascending: false });

  if (error) {
    if (isMissingTableError(error)) return { rows: [], migrationRequired: true };
    throw error;
  }
  return { rows: data || [], migrationRequired: false };
};

const getOffersByApplicationIds = async (applicationIds) => {
  if (!applicationIds || applicationIds.length === 0) return [];
  const { data, error } = await supabase
    .from("offers")
    .select("*")
    .in("application_id", applicationIds)
    .order("created_at", { ascending: false });

  if (error) {
    if (isMissingTableError(error)) return [];
    throw error;
  }
  return data || [];
};

const updateOfferStatus = async (offerId, status) => {
  const { data, error } = await supabase
    .from("offers")
    .update({
      status,
      responded_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", offerId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

module.exports = {
  createOffer,
  getOfferById,
  getOffersByRecruiter,
  getOffersByCandidate,
  getOffersByApplicationIds,
  updateOfferStatus,
};
