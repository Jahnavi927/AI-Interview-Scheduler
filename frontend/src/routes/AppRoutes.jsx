import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import DashboardLayout from "../layouts/DashboardLayout";
import { useAuth } from "../context/AuthContext";

import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";

import CandidateOverview from "../pages/candidate/CandidateOverview";
import CandidateJobsPage from "../pages/candidate/CandidateJobsPage";
import CandidateApplicationsPage from "../pages/candidate/CandidateApplicationsPage";
import CandidateInterviewsPage from "../pages/candidate/CandidateInterviewsPage";
import CandidateOffersPage from "../pages/candidate/CandidateOffersPage";
import CandidateResumePage from "../pages/candidate/CandidateResumePage";
import CandidateProfilePage from "../pages/candidate/CandidateProfilePage";

import RecruiterOverview from "../pages/recruiter/RecruiterOverview";
import RecruiterJobsPage from "../pages/recruiter/RecruiterJobsPage";
import RecruiterApplicationsPage from "../pages/recruiter/RecruiterApplicationsPage";
import RecruiterCandidatesPage from "../pages/recruiter/RecruiterCandidatesPage";
import RecruiterInterviewsPage from "../pages/recruiter/RecruiterInterviewsPage";
import RecruiterOffersPage from "../pages/recruiter/RecruiterOffersPage";
import RecruiterInterviewersPage from "../pages/recruiter/RecruiterInterviewersPage";

import InterviewerOverview from "../pages/interviewer/InterviewerOverview";
import InterviewerInterviewsPage from "../pages/interviewer/InterviewerInterviewsPage";
import InterviewerFeedbackPage from "../pages/interviewer/InterviewerFeedbackPage";
import InterviewerProfilePage from "../pages/interviewer/InterviewerProfilePage";

function RootRedirect() {
  const { user, token, getHomePath } = useAuth();
  if (token && user) return <Navigate to={getHomePath(user.role)} replace />;
  return <Navigate to="/login" replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Candidate Portal */}
      <Route
        path="/candidate"
        element={
          <ProtectedRoute allowedRoles={["candidate"]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<CandidateOverview />} />
        <Route path="jobs" element={<CandidateJobsPage />} />
        <Route path="applications" element={<CandidateApplicationsPage />} />
        <Route path="interviews" element={<CandidateInterviewsPage />} />
        <Route path="offers" element={<CandidateOffersPage />} />
        <Route path="resume" element={<CandidateResumePage />} />
        <Route path="profile" element={<CandidateProfilePage />} />
      </Route>

      {/* Recruiter Dashboard */}
      <Route
        path="/recruiter"
        element={
          <ProtectedRoute allowedRoles={["recruiter", "admin"]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<RecruiterOverview />} />
        <Route path="jobs" element={<RecruiterJobsPage />} />
        <Route path="applications" element={<RecruiterApplicationsPage />} />
        <Route path="candidates" element={<RecruiterCandidatesPage />} />
        <Route path="interviews" element={<RecruiterInterviewsPage />} />
        <Route path="offers" element={<RecruiterOffersPage />} />
        <Route path="interviewers" element={<RecruiterInterviewersPage />} />
      </Route>

      {/* Interviewer Dashboard */}
      <Route
        path="/interviewer"
        element={
          <ProtectedRoute allowedRoles={["interviewer"]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<InterviewerOverview />} />
        <Route path="interviews" element={<InterviewerInterviewsPage />} />
        <Route path="feedback" element={<InterviewerFeedbackPage />} />
        <Route path="profile" element={<InterviewerProfilePage />} />
      </Route>

      <Route path="*" element={<RootRedirect />} />
    </Routes>
  );
}
