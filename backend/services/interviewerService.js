const interviewerRepository = require("../repositories/interviewerRepository");

const getOrCreateInterviewerProfile = async (userId) => {
  let profile = await interviewerRepository.getInterviewerByUserId(userId);
  if (!profile) {
    await interviewerRepository.createInterviewer(userId);
    profile = await interviewerRepository.getInterviewerByUserId(userId);
  }
  return profile;
};

const updateInterviewerProfile = async (userId, payload) => {
  await getOrCreateInterviewerProfile(userId);
  const allowed = {};
  if (payload.department !== undefined) allowed.department = payload.department;
  if (payload.availability !== undefined) allowed.availability = payload.availability;
  return await interviewerRepository.updateInterviewerProfile(userId, allowed);
};

const getAllInterviewers = async () => {
  return await interviewerRepository.getAllInterviewers();
};

module.exports = {
  getOrCreateInterviewerProfile,
  updateInterviewerProfile,
  getAllInterviewers,
};
