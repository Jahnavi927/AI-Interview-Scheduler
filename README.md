Wen? — AI-Powered Interview Scheduling Platform
Smarter Scheduling. Better Hiring.

Wen? is a full-stack recruitment and interview coordination application that brings job management, candidate applications, AI-assisted resume analysis, interview scheduling, interviewer feedback, in-app notifications, and offer management into one role-based platform. This README distinguishes implemented source-code capabilities and supplied live-schema facts from workflows that still require end-to-end runtime verification.

The platform has three primary role-based experiences:
- Candidate Portal — discover open jobs, manage a profile and resume, apply for jobs, track application progress, view interviews, and respond to offers.
- Recruiter Dashboard — manage jobs and candidates, review applications, schedule and reschedule interviews, review feedback, and manage offers.
- Interviewer Dashboard — view assigned interviews, update interview status, manage an interviewer profile, and submit feedback.
Documentation accuracy: Database inventory and foreign-key information in this README are based on user-provided exports from the live Supabase public schema: 13 physical tables, 19 foreign-key relationships, and the interview_details view. Source-code descriptions are based on the uploaded repository snapshot. The existence of a route or UI page does not, by itself, prove that every external integration or end-to-end workflow has been tested in a live environment. Items that require runtime verification are identified below.

Security notice before public deployment: The inspected registration validator currently accepts admin as a self-selected role. Do not deploy this version as a public service until public registration is restricted to non-privileged roles and admin accounts are provisioned through a trusted process. Never commit .env files, API keys, SMTP credentials, JWT secrets, or Supabase service-role keys. See Authentication and access control.

Contents
- Project overview
- Features by role
- Technology stack
- Architecture
- Repository structure
- Application workflows
- Database and migrations
- API reference
- Authentication and access control
- AI resume analysis
- Resume storage
- Email and notifications
- Local setup
- Environment configuration
- Running the application
- Testing
- Engineering practices and production-readiness
- Known limitations and verification checklist
- Roadmap
Project overview
Recruitment involves several connected activities: publishing a job, receiving applications, reviewing candidate information, arranging interviews, collecting interviewer feedback, and communicating hiring decisions. When these activities are handled through disconnected tools, recruiters and candidates can lose visibility into the process.

Wen? is designed to connect these activities through a single application backed by a REST API and a relational database.
Project goals
1. Provide separate, role-aware workspaces for candidates, recruiters, and interviewers.
2. Keep job, application, interview, feedback, and offer information connected.
3. Support AI-assisted resume analysis to help recruiters review candidate information.
4. Coordinate interview scheduling and rescheduling.
5. Notify relevant participants about interview and hiring updates.
6. Keep the codebase structured so that features can be maintained and extended incrementally.
Features by role
Candidate Portal
The frontend contains candidate pages for:
- Candidate overview.
- Browsing open jobs and viewing job details.
- Applying for jobs.
- Viewing submitted applications and withdrawing an application.
- Managing candidate profile information.
- Uploading a PDF resume and retrieving a temporary signed resume URL.
- Triggering AI resume analysis and viewing the saved analysis.
- Viewing scheduled interviews.
- Viewing offers and responding to an offer.
Recruiter Dashboard
The frontend contains recruiter pages for:
- Recruiter overview and analytics.
- Creating, listing, updating, and closing job postings.
- Reviewing applications.
- Viewing candidate information.
- Viewing the interviewer directory.
- Scheduling and rescheduling interviews.
- Updating interview status.
- Reviewing interview feedback.
- Creating and viewing offers.
- Viewing notifications.
Interviewer Dashboard
The frontend contains interviewer pages for:
- Interviewer overview.
- Viewing assigned interviews.
- Updating interview status.
- Submitting and viewing feedback.
- Viewing and updating interviewer profile information.
Shared capabilities
- Registration and login.
- JWT-based authenticated API requests.
- Role-based route protection in the frontend and role checks in the backend.
- Centralized Axios configuration.
- Notification retrieval and read-status updates.
- Relational data persistence through Supabase PostgreSQL.
Technology stack
Layer	Technology	Purpose
Frontend	React 19	Component-based user interface
Frontend tooling	Vite	Development server and production build
Styling	Tailwind CSS 4	Utility-first styling
Routing	React Router 7	Client-side navigation and protected routes
HTTP client	Axios	Frontend-to-backend API communication
Calendar	FullCalendar React, DayGrid, TimeGrid	Calendar-oriented interview presentation
Backend runtime	Node.js	JavaScript server runtime
Backend framework	Express 5	REST API and middleware
Database	Supabase PostgreSQL	Relational application data
Database client	Supabase JavaScript client	Backend database and Storage access
AI	Google Gemini API (@google/genai)	Resume analysis
Authentication	JSON Web Token (jsonwebtoken)	Stateless API authentication
Password hashing	bcryptjs	Password hashing with 10 salt rounds in the inspected authentication service
Upload handling	Multer	PDF upload handling
PDF processing	pdf-parse	PDF text extraction
Email	Nodemailer	SMTP-based email delivery
Validation	express-validator	Request validation
API testing	Postman	Manual API testing
Version control	Git and GitHub	Source history and collaboration
Architecture
Wen? uses a React frontend and an Express backend. The backend is organized into layers that separate HTTP handling, business logic, and database access.
High-level architecture
Candidate / Recruiter / Interviewer
                 |
                 v
        React + Vite Frontend
                 |
          Axios HTTP Client
                 |
          Express REST API
                 |
       Authentication Middleware
                 |
       Role Authorization Middleware
                 |
               Routes
                 |
             Controllers
                 |
              Services
                 |
            Repositories
                 |
        Supabase PostgreSQL
                 |
       Supabase Storage (resumes)

External integrations:
  Express backend --> Google Gemini API
  Express backend --> SMTP server through Nodemailer
Backend request flow
Client → Route → Middleware → Controller → Service → Repository → Supabase
Layer	Responsibility
Routes	Define URL paths, HTTP methods, and middleware chains.
Middleware	Verify JWTs, enforce role access, and process uploads.
Controllers	Read request data, call services, and return HTTP responses.
Services	Apply business rules and coordinate application workflows.
Repositories	Encapsulate Supabase database queries.
External utilities	Provide integrations for Gemini, PDF parsing, Storage, and email.
Frontend organization
The frontend separates:
- pages/ — screens grouped by authentication and user role.
- components/ — shared interface elements.
- layouts/ — shared authentication and dashboard layouts.
- context/ — authentication state.
- routes/ — route definitions and protected-route logic.
- services/ — API functions grouped by domain.
- services/api.js — shared Axios instance, base URL, JWT header injection, and common error-message extraction.
The central Axios instance uses VITE_API_URL when configured and otherwise uses /api. The Vite development server proxies /api requests to http://localhost:5000.
Repository structure
AI-Interview-Scheduler/
├── backend/
│   ├── ai/
│   │   └── prompts.js
│   ├── config/
│   │   ├── db.js
│   │   ├── jwt.js
│   │   └── supabase.js
│   ├── controllers/
│   │   ├── aiController.js
│   │   ├── applicationController.js
│   │   ├── authController.js
│   │   ├── candidateController.js
│   │   ├── feedbackController.js
│   │   ├── interviewController.js
│   │   ├── interviewerController.js
│   │   ├── jobController.js
│   │   ├── notificationController.js
│   │   ├── offerController.js
│   │   └── recruiterController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── roleMiddleware.js
│   │   └── uploadMiddleware.js
│   ├── migrations/
│   │   └── 001_wen_upgrade.sql
│   ├── repositories/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   │   ├── gemini.js
│   │   ├── generateToken.js
│   │   ├── mailer.js
│   │   ├── pdfParser.js
│   │   └── supabaseStorage.js
│   ├── validations/
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   ├── candidate/
│   │   │   ├── recruiter/
│   │   │   └── interviewer/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── package.json
└── README.md
The repository also contains a root testPdf.js and a root package manifest. The primary application dependencies and scripts are defined separately in backend/package.json and frontend/package.json.
Application workflows
1. Candidate application workflow
Candidate registers / logs in
          |
          v
Completes profile and uploads resume
          |
          v
Browses open jobs
          |
          v
Submits an application
          |
          v
Recruiter reviews application
          |
          v
Application status is updated
          |
          v
Candidate tracks application progress
2. AI resume analysis workflow
Candidate uploads PDF resume
          |
          v
Multer validates and receives the file
          |
          v
Resume is stored in Supabase Storage
          |
          v
Backend obtains resume content
          |
          v
PDF text extraction
          |
          v
Gemini API analysis
          |
          v
Structured analysis is persisted
          |
          v
Candidate / recruiter can use available insights
The exact analysis fields and scoring behaviour should be checked against the current AI prompt, service, controller, and database records before being treated as a fixed public contract.
3. Recruiter interview scheduling workflow
Recruiter reviews an application
          |
          v
Selects candidate and interviewer
          |
          v
Submits interview details
          |
          v
Backend validates scheduling request
          |
          v
Interview record is saved
          |
          v
Email notification is attempted
          |
          v
Interview appears in relevant role views
The interview service should be treated as the source of truth for scheduling rules. Validate actual runtime behaviour for duplicate rounds, interviewer availability, date/time handling, and notification delivery.
4. Interviewer feedback workflow
Interviewer signs in
          |
          v
Views assigned interviews
          |
          v
Updates interview status
          |
          v
Submits feedback
          |
          v
Feedback is stored
          |
          v
Recruiter can retrieve feedback for the interview
5. Offer workflow
Recruiter creates an offer for an application
          |
          v
Offer is stored
          |
          v
Candidate views the offer
          |
          v
Candidate accepts or declines
          |
          v
Offer response is stored
Database and migrations
Database technology and verified inventory
Wen? uses Supabase PostgreSQL as its relational database. The live Supabase public schema was queried through information_schema and returned:
- 13 physical tables (BASE TABLE objects).
- 19 foreign-key relationships in the supplied foreign-key export.
- 1 view: public.interview_details (a view, not a physical table, so it is not included in the 13-table count).
The 13 verified physical tables are:
#	Table	Responsibility
1	users	User accounts and identity records for application roles.
2	candidates	Candidate-specific profile information linked to a user.
3	interviewers	Interviewer-specific profile information linked to a user.
4	jobs	Recruiter-created job postings and department association.
5	applications	Candidate applications to jobs and hiring-process status.
6	interviews	Interview schedule, participants, round, type, status, and related details.
7	feedback	Interviewer feedback associated with an interviewer.
8	resume_analysis	AI resume-analysis records associated with candidates.
9	notifications	User notifications and read status.
10	offers	Hiring offers and candidate responses.
11	departments	Reusable department master data.
12	skills	Reusable skills master data.
13	job_skills	Junction table linking jobs and skills.
There is no separate recruiters table in this verified inventory. Recruiter identity is represented through users and the recruiter references in related tables.
Verified foreign-key relationships
The supplied Supabase foreign-key export confirms the following 19 relationships:
Referencing table	Foreign-key column	Referenced table	Referenced column
applications	decision_by	users	id
applications	candidate_id	candidates	id
applications	job_id	jobs	id
candidates	user_id	users	id
feedback	interviewer_id	interviewers	id
interviewers	user_id	users	id
interviews	interviewer_id	interviewers	id
interviews	application_id	applications	id
interviews	recruiter_id	users	id
job_skills	job_id	jobs	id
job_skills	skill_id	skills	id
jobs	recruiter_id	users	id
jobs	department_id	departments	id
notifications	user_id	users	id
offers	application_id	applications	id
offers	job_id	jobs	id
offers	candidate_id	candidates	id
offers	recruiter_id	users	id
resume_analysis	candidate_id	candidates	id
These foreign keys establish the referenced relationships. Whether a relationship is strictly one-to-one or one-to-many also depends on unique constraints and other schema rules; those should be checked separately before describing cardinality as guaranteed.

A notable many-to-many design is the relationship between jobs and skills. A job can be associated with multiple skills, and a skill can be reused across multiple jobs through job_skills.
interview_details view
The live database contains the view public.interview_details. It is not another physical table. It starts from interviews and uses six JOIN references across five joined table names (the users table is joined twice under different aliases). This means the view references six distinct tables in total, including interviews:
1. applications (interviews.application_id = applications.id)
2. candidates (applications.candidate_id = candidates.id)
3. users as cu (candidates.user_id = cu.id) to retrieve candidate email
4. jobs (applications.job_id = jobs.id)
5. interviewers (interviews.interviewer_id = interviewers.id)
6. users as iu (interviewers.user_id = iu.id) to retrieve interviewer name and email
The view exposes interview identifiers and scheduling details alongside candidate, job, and interviewer information. Its selected fields include candidate ID, name, email, phone and resume URL; job ID, title, department and location; interviewer name and email; and interview round, type, scheduled time, duration, meeting link, location, notes, status, and timestamps.

Example query:
SELECT *
FROM public.interview_details;
The view simplifies dashboard and API queries by making commonly needed interview context available through one database object. It does not duplicate the underlying records; it presents joined data from the source tables.

Schema consistency note: The supplied view definition selects j.department, while the foreign-key export also confirms jobs.department_id → departments.id. The database therefore has a department foreign-key relationship, but the supplied view currently selects the jobs.department column. Check whether both columns exist and whether the view should instead join departments to return the current master-data department name. Do not silently assume they are interchangeable.
Existing migration and schema provenance
The repository snapshot used to prepare this README contains backend/migrations/001_wen_upgrade.sql. That file is an upgrade migration, not a complete initial schema/bootstrap migration. It:
1. Adds nullable company_name to public.jobs.
2. Adds nullable decision_at and decision_by fields to public.applications.
3. Replaces the applications status check constraint with a hiring-lifecycle status allowlist.
4. Creates public.notifications if it does not exist.
5. Creates public.offers if it does not exist.
6. Adds indexes for notification and offer lookups.
7. Enables Row Level Security on notifications and offers.
8. Revokes direct table privileges from anon and authenticated, grants access to service_role, and adds restrictive deny-all policies for direct client access.
The live Supabase inventory confirms that departments, skills, and job_skills exist. However, the uploaded repository snapshot does not include the previously discussed 002_departments_and_skills.sql migration. Keep the live database state and the checked-in migration history distinct: the database has these tables, but the migration needed to reproduce them is not present in that snapshot. Add and version the corresponding migration in the repository so a fresh environment can reproduce the verified schema.
Migration safety
Database changes should be managed through versioned migrations rather than undocumented manual edits. Before applying a migration:
1. Inspect the target schema and existing records.
2. Back up important data before risky changes.
3. Write an idempotent or otherwise safely repeatable migration where appropriate.
4. Preserve existing values and explicitly handle data-type transformations.
5. Validate against a development or staging database.
6. Verify row counts, constraints, indexes, and application queries after migration.
7. Test affected API and UI workflows.
For a multi-statement PostgreSQL transaction:
BEGIN;

-- Apply related schema or data changes here.
-- Validate the expected result before committing.

COMMIT;
If validation fails before commit, use ROLLBACK; to cancel the uncommitted changes. A transaction does not automatically make an unsafe migration safe; the statements and data transformations must still be designed and tested correctly.
API reference
All API routes are mounted under /api. Protected endpoints require:
Authorization: Bearer <JWT>
The tables below are derived from the route files in this repository snapshot. Request bodies and response shapes should be checked in the corresponding controllers and services.
Authentication — /api/auth
Method	Endpoint	Access	Purpose
POST	/api/auth/register	Public	Register a user
POST	/api/auth/login	Public	Authenticate a user
GET	/api/auth/profile	Authenticated	Get the logged-in user's profile
GET	/api/auth/candidate-dashboard	Candidate	Candidate access test endpoint
GET	/api/auth/recruiter-dashboard	Recruiter	Recruiter access test endpoint
GET	/api/auth/admin-dashboard	Admin	Admin access test endpoint
Candidate — /api/candidate
Method	Endpoint	Access	Purpose
GET	/api/candidate/profile	Candidate	Get candidate profile
PUT	/api/candidate/profile	Candidate	Update candidate profile
POST	/api/candidate/resume	Candidate	Upload a PDF resume (resume multipart field)
GET	/api/candidate/resume	Candidate	Retrieve a signed resume URL
POST	/api/candidate/test-ai	Candidate	Temporary Gemini test endpoint
AI — /api/ai
Method	Endpoint	Access	Purpose
POST	/api/ai/analyze-resume	Candidate	Trigger resume analysis
GET	/api/ai/analysis	Candidate	Retrieve resume analysis
Jobs — /api/jobs
Method	Endpoint	Access	Purpose
POST	/api/jobs	Recruiter	Create a job
GET	/api/jobs	Recruiter	List recruiter's jobs
GET	/api/jobs/open	Authenticated	List open jobs
GET	/api/jobs/:id	Authenticated	Retrieve a job
PUT	/api/jobs/:id	Recruiter	Update a job
DELETE	/api/jobs/:id	Recruiter	Close a job
Applications — /api/applications
Method	Endpoint	Access	Purpose
POST	/api/applications/apply	Candidate	Apply for a job
GET	/api/applications/my	Candidate	List own applications
GET	/api/applications/recruiter/all	Recruiter / Admin	List applications for recruiter's jobs
GET	/api/applications/job/:jobId	Recruiter / Admin	List applications for a job
GET	/api/applications/candidate/:candidateId	Candidate / Recruiter / Admin	List applications for a candidate; ownership is checked in application logic
GET	/api/applications/:id	Authenticated	Retrieve an application; ownership is checked in application logic
PUT	/api/applications/:id	Candidate	Update own application
PATCH	/api/applications/:id/status	Recruiter / Admin	Update application status
DELETE	/api/applications/:id	Candidate / Admin	Delete an application; ownership is checked in application logic
Recruiter — /api/recruiter
Method	Endpoint	Access	Purpose
GET	/api/recruiter/candidates	Recruiter	List candidates
GET	/api/recruiter/candidate/:id	Recruiter	Retrieve a candidate
GET	/api/recruiter/analytics	Recruiter / Admin	Retrieve recruiter analytics
Interviewers — /api/interviewers
Method	Endpoint	Access	Purpose
GET	/api/interviewers	Recruiter / Admin	List interviewers
GET	/api/interviewers/profile	Interviewer	Get own interviewer profile
PUT	/api/interviewers/profile	Interviewer	Update own interviewer profile
Interviews — /api/interviews
Method	Endpoint	Access	Purpose
POST	/api/interviews	Recruiter / Admin	Schedule an interview
GET	/api/interviews/recruiter	Recruiter / Admin	List interviews scheduled by recruiter
GET	/api/interviews/candidate	Candidate	List candidate interviews
GET	/api/interviews/interviewer	Interviewer	List assigned interviews
PUT	/api/interviews/:id/reschedule	Recruiter / Admin	Reschedule an interview
PATCH	/api/interviews/:id/status	Recruiter / Interviewer / Admin	Update interview status
Feedback — /api/feedback
Method	Endpoint	Access	Purpose
POST	/api/feedback	Interviewer	Submit or update interview feedback
GET	/api/feedback/my	Interviewer	List own feedback
GET	/api/feedback/interview/:interviewId	Recruiter / Interviewer / Admin	Retrieve feedback for an interview
Notifications — /api/notifications
Method	Endpoint	Access	Purpose
GET	/api/notifications	Authenticated	List own notifications
PATCH	/api/notifications/read-all	Authenticated	Mark all notifications as read
PATCH	/api/notifications/:id/read	Authenticated	Mark one notification as read
Offers — /api/offers
Method	Endpoint	Access	Purpose
POST	/api/offers	Recruiter / Admin	Create an offer
GET	/api/offers/recruiter	Recruiter / Admin	List recruiter offers
GET	/api/offers/candidate	Candidate	List candidate offers
PATCH	/api/offers/:id/respond	Candidate	Accept or decline an offer
Authentication and access control
JWT authentication
The backend authentication middleware:
1. Reads the Authorization request header.
2. Requires the Bearer token format.
3. Verifies the token using JWT_SECRET.
4. Attaches the decoded user information to req.user.
5. Returns HTTP 401 when the token is missing, invalid, or expired.
Role-based authorization
The role middleware checks the authenticated user's role against the roles allowed by a route. The route definitions use roles including:
- candidate
- recruiter
- interviewer
- admin
The frontend also uses protected routes to restrict role-specific pages. Frontend route protection improves the user experience, but backend authorization remains essential because API access must be enforced on the server.
Password handling
The inspected authentication service imports bcryptjs and hashes passwords with 10 salt rounds during registration. Login uses bcrypt.compare() to compare the submitted password with the stored hash. Although both bcrypt and bcryptjs appear in the dependency manifest, the inspected service uses bcryptjs.
Public registration and privileged roles
Security issue identified in the inspected source: the registration validation accepts admin as a role, and the registration service uses the submitted role. The frontend registration form displaying only candidate, recruiter, and interviewer options does not prevent a caller from sending an API request directly with role: "admin".

Public registration should allow only candidate, recruiter, and interviewer. Admin accounts should be provisioned through a separate trusted, protected process and must not be self-assigned through the public registration endpoint. Until this is corrected and retested, public admin registration must be treated as a known security issue.
AI resume analysis
The backend integrates Google's Gemini API through the @google/genai package.

The AI integration is organized around:
- backend/ai/prompts.js — analysis prompt definitions.
- backend/utils/gemini.js — Gemini client initialization.
- backend/services/aiService.js — AI-related application logic.
- backend/controllers/aiController.js — HTTP handling.
- backend/repositories/aiRepository.js — persistence of resume-analysis records.
The candidate-facing API exposes endpoints to trigger analysis and retrieve saved analysis.

AI-generated results should be treated as decision-support information. Recruiters should review the original resume and evaluate candidates using consistent, job-relevant criteria rather than relying exclusively on an AI score or recommendation.
Resume storage
Resume uploads use Multer memory storage and accept PDF files only. The configured maximum file size is 5 MB.

The backend Storage utility uploads resume files to the Supabase Storage bucket named:
resume-files
The utility stores files under a resumes/ path and generates a signed URL with a 60-second validity period when retrieving a resume.

Before using the resume workflow, create/configure the expected Storage bucket in Supabase and verify its access configuration.
Email and notifications
Email delivery
The backend uses Nodemailer. The mail utility supports either:
- A custom SMTP host using SMTP_HOST, SMTP_PORT, SMTP_USER, and SMTP_PASS (or the corresponding EMAIL_USER / EMAIL_PASS values), or
- Gmail transport when no custom SMTP host is configured.
The mailer contains functions for interview invitations/rescheduling, hiring decision emails, and offer-related emails.

Email delivery is configuration-dependent. If SMTP credentials are not configured, the mail utility can skip delivery; if sending fails, it returns an error result. The repository confirms the Nodemailer integration, but live delivery has not been verified as part of this documentation update. Test the configured SMTP provider using the running application and confirm receipt at the intended recipient mailbox. A successful SMTP send response alone does not guarantee inbox placement.
In-app notifications
The repository contains notification routes, controller, service, and repository code. Authenticated users can retrieve their notifications and mark one or all as read.

The upgrade migration creates the notifications table and adds a user/time index.
Local setup
Prerequisites
- Node.js and npm.
- A Supabase project with the required application schema.
- A Google Gemini API key.
- An SMTP provider if email delivery is required.
- Git.
1. Clone the repository
git clone <YOUR_REPOSITORY_URL>
cd AI-Interview-Scheduler
Replace <YOUR_REPOSITORY_URL> with the actual repository URL.
2. Install backend dependencies
cd backend
npm install
3. Configure backend environment variables
Create backend/.env and add the variables listed in Environment configuration.

Do not commit this file.
4. Configure the database
- Create or connect the Supabase project.
- Confirm that the base application schema exists.
- Confirm the tables and view referenced by the backend repositories.
- Configure the resume-files Storage bucket.
- Review backend/migrations/001_wen_upgrade.sql before applying it.
- Run the migration in the intended Supabase environment and verify its result.
Important: The repository snapshot includes an upgrade migration, not a complete database bootstrap schema. A new Supabase project may require the original base schema before the upgrade migration can run successfully.
5. Install frontend dependencies
Open a second terminal:
cd frontend
npm install
6. Start the backend
From the backend directory:
npm run dev
The backend defaults to:
http://localhost:5000
The root health-check endpoint is:
GET /
Expected response shape:
{
  "success": true,
  "message": "🚀 AI Interview Scheduler API Running"
}
7. Start the frontend
From the frontend directory:
npm run dev
Vite is configured to use port 5173 and proxy /api requests to http://localhost:5000.

Open:
http://localhost:5173
Environment configuration
Create backend/.env:
# Backend
PORT=5000
JWT_SECRET=replace_with_a_long_random_secret

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Gemini
GEMINI_API_KEY=your_gemini_api_key

# Email: use EMAIL_USER / EMAIL_PASS or SMTP_USER / SMTP_PASS
EMAIL_USER=your_smtp_username
EMAIL_PASS=your_smtp_password_or_app_password
EMAIL_FROM=your_sender_address

# Optional custom SMTP configuration
SMTP_HOST=your_smtp_host
SMTP_PORT=587
SMTP_USER=your_smtp_username
SMTP_PASS=your_smtp_password

Optional frontend environment configuration:
VITE_API_URL=/api
For a different backend host, set VITE_API_URL to the appropriate API base URL.
Environment variable notes
- The current backend Supabase client uses SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.
- Treat the Supabase service-role key as a privileged server-side secret. Never expose it in frontend variables or browser code.
- JWT_SECRET must be strong and private.
- GEMINI_API_KEY must remain server-side.
- SMTP variables are only required when email delivery is enabled.
- Never commit real credentials to Git.
Running the application
The backend scripts are:
Command	Description
npm run dev	Starts the Express server with Nodemon
npm start	Starts the Express server with Node.js
Run these commands from backend/.

The frontend scripts are:
Command	Description
npm run dev	Starts the Vite development server
npm run build	Builds the frontend for production
npm run preview	Previews the production build locally
npm run lint	Runs Oxlint
Run these commands from frontend/.
Testing
API testing with Postman
1. Start the backend.
2. Test GET http://localhost:5000/.
3. Register a test account using POST /api/auth/register.
4. Log in using POST /api/auth/login.
5. Copy the returned JWT.
6. For protected endpoints, add:
Authorization: Bearer <JWT>
7. Test endpoints using accounts with the appropriate roles.
8. Verify both the HTTP response and the corresponding database changes in Supabase.
Suggested workflow test matrix
Area	Suggested test
Authentication	Register, login, retrieve profile, invalid token
Authorization	Attempt a role-restricted endpoint with the wrong role
Candidate profile	Retrieve and update candidate profile
Resume	Upload a valid PDF, reject a non-PDF, test the size limit, retrieve signed URL
AI analysis	Trigger analysis and retrieve saved analysis; test provider errors
Jobs	Create, list, retrieve, update, and close a job
Applications	Apply, list, update status, withdraw/delete according to permissions
Interviews	Schedule, list by role, reschedule, and update status
Feedback	Submit feedback and retrieve it by interviewer/interview
Notifications	Retrieve notifications and mark one/all as read
Offers	Create an offer, retrieve it, and submit candidate response
Email	Test SMTP configuration and verify actual recipient delivery
Frontend verification
- Test login and registration.
- Confirm each role is redirected to the correct dashboard.
- Confirm protected routes reject users with the wrong role.
- Test loading, empty, success, and error states.
- Verify API requests and responses in the browser's Network panel.
- Verify that changes made in the UI persist in Supabase and appear after refresh.
Engineering practices and production-readiness
The project should evolve through small, reviewable changes. AI coding agents can help inspect code and suggest implementations, but generated changes must be reviewed and tested.
Database changes
- Use versioned migration files.
- Preserve existing records when changing schema or data types.
- Plan data transformations explicitly; do not assume existing values can be cast safely.
- Use transactions where appropriate.
- Validate constraints, indexes, row counts, and application queries after migration.
- Keep migration scripts and application code compatible during rollout where possible.
Reusable frontend components
- Extract repeated UI patterns into shared components.
- Keep components focused on one responsibility.
- Reuse form controls and selection components where their behaviour is genuinely shared.
- Keep API calls in service modules rather than scattering request logic across pages.
- Handle loading, error, and empty states consistently.
API evolution
- Treat request and response formats as contracts between frontend and backend.
- Before changing an endpoint, search for every frontend and backend consumer.
- Prefer backward-compatible changes when possible.
- Validate inputs at the API boundary.
- Test the endpoint and all affected workflows after a change.
- Keep API error responses predictable.
Scalability and maintainability
- Keep controllers thin and business rules in services.
- Keep database access in repositories.
- Add indexes based on actual query patterns and measured performance.
- Avoid unnecessary duplicate requests and repeated expensive computations.
- Add automated tests for critical business rules and integration paths.
- Use structured logging and monitoring before production deployment.
- Separate development, staging, and production configuration.
Security work still required before production
The existing JWT and role middleware are foundations, not a complete production security review. Before deployment, review:
- Registration permissions and whether users can self-assign privileged roles.
- Input validation and output encoding.
- Authorization and ownership checks for every resource.
- Rate limiting and abuse protection.
- CORS and secure HTTP configuration.
- Secret rotation and secure deployment-time secret storage.
- File upload validation and storage access.
- Database permissions and Row Level Security strategy.
- Audit logging, error handling, and dependency updates.
Known limitations and verification checklist
The following points should be confirmed before describing the system as production-ready:
- [ ] Verify the full candidate, recruiter, and interviewer workflows end to end.
- [x] Verify the live public-schema table inventory: 13 physical tables.
- [x] Export and document 19 foreign-key relationships.
- [x] Obtain the interview_details view definition.
- [ ] Add the complete reproducible base schema and missing departments/skills migration to version control.
- [ ] Review the jobs.department versus jobs.department_id / departments consistency and update the view if required.
- [ ] Publish an ER diagram based on the complete schema, including primary keys, unique constraints, and cardinalities.
- [ ] Verify all database constraints and ownership checks.
- [ ] Verify resume upload, signed URL expiry, and access permissions.
- [ ] Verify Gemini behaviour, failure handling, and analysis persistence.
- [ ] Test SMTP delivery with the actual configured provider and confirm receipt at intended mailboxes.
- [ ] Verify interview conflict/availability rules and time-zone handling.
- [ ] Add automated unit, API integration, and frontend tests.
- [ ] Restrict public registration to candidate, recruiter, and interviewer; provision admin accounts through a trusted protected process.
- [ ] Add production logging, monitoring, backups, and deployment configuration.
- [ ] Review performance under realistic data volumes and concurrent usage.
Snapshot-specific notes
- The backend route files include candidate, recruiter, interviewer, job, application, interview, feedback, notification, offer, and AI route groups.
- The frontend route configuration includes role-specific candidate, recruiter, and interviewer pages.
- The uploaded repository snapshot contains 001_wen_upgrade.sql, while the live Supabase database has 13 tables including departments, skills, and job_skills. The migration history in the snapshot is therefore not sufficient to recreate the complete live schema from scratch.
- The supplied database exports confirm the department and skills tables and their foreign-key relationships. They do not, by themselves, verify the corresponding API endpoints or frontend integration; document those as implemented only after checking the current source and testing the workflows.
- No automated test suite is defined in the package scripts shown in this snapshot. Postman/manual verification is therefore important, and automated coverage remains a recommended improvement.
Roadmap
Potential next steps, subject to implementation and prioritization:
1. Complete and verify all three role-based workflows.
2. Establish a complete, versioned database schema and ER diagram.
3. Add reusable master-data management for departments and skills, with backward-compatible migration of existing job data.
4. Improve reusable frontend components and form validation.
5. Add automated backend and frontend tests.
6. Strengthen security and authorization checks.
7. Add observability, performance testing, and production deployment automation.
8. Establish a release process with staging validation and rollback planning.
Project objective
Wen? aims to make recruitment coordination more organized by connecting candidates, recruiters, and interviewers through shared workflows, structured data, AI-assisted resume insights, and interview scheduling.

Wen? — Smarter Scheduling. Better Hiring.
