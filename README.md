# Wen? — AI-Powered Interview Scheduling Platform

**Smarter Scheduling. Better Hiring.**

Wen? is a full-stack recruitment management platform designed to simplify interview coordination and streamline the hiring workflow. It brings candidate management, job applications, interview scheduling, and AI-powered resume analysis into a centralized system.

## Overview

Traditional recruitment processes often involve fragmented communication, manual resume screening, and time-consuming interview coordination.

Wen? aims to address these challenges by providing a centralized platform that helps recruiters manage candidate information, evaluate applications, and coordinate interviews more efficiently.

## Core Features

- **Authentication & Authorization** — Secure user authentication with role-based access.
- **Candidate Management** — Organize and manage candidate profiles and information.
- **Job Management** — Create and manage job openings.
- **Application Management** — Track candidate applications throughout the recruitment process.
- **AI Resume Analysis** — Extract resume information, identify relevant skills, and generate structured candidate insights using Google's Gemini API.
- **Interview Scheduling** — Create, manage, update, and reschedule interview appointments.
- **Email Notifications** — SMTP-based email infrastructure for interview-related communication.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | Supabase PostgreSQL |
| AI Integration | Google Gemini API |
| Authentication | JWT, bcrypt |
| Email Service | Nodemailer, Gmail SMTP |
| API Testing | Postman |
| Version Control | Git, GitHub |

## System Architecture

The backend follows a layered architecture to maintain separation of concerns and improve maintainability.

**Request Flow:**

`Client → Routes → Controllers → Services → Repositories → Supabase`

- **Routes:** Define API endpoints.
- **Controllers:** Handle incoming requests and outgoing responses.
- **Services:** Contain application logic and business rules.
- **Repositories:** Manage database operations.
- **Database:** Stores application and recruitment data.

## Project Structure

```text
Wen/
├── backend/
│   ├── ai/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── repositories/
│   ├── routes/
│   ├── services/
│   ├── templates/
│   ├── uploads/
│   ├── validations/
│   └── server.js
│
├── frontend/
│
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- Supabase account
- Google AI Studio API key
- Gmail account with an App Password (for SMTP)

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd Wen
```

### 2. Configure the Backend

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:

```env
PORT=5000
JWT_SECRET=your_jwt_secret
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
GEMINI_API_KEY=your_gemini_api_key
EMAIL_USER=your_email
EMAIL_PASS=your_email_app_password
EMAIL_FROM=your_email
```

### 3. Start the Backend

```bash
npm run dev
```

The API runs locally at:

`http://localhost:5000`

### 4. Run the Frontend

Once the frontend setup is available:

```bash
cd frontend
npm install
npm run dev
```

## Development Status

Wen? is under active development.

| Component | Status |
|---|---|
| Backend Foundation & Authentication | Implemented |
| Candidate & Recruiter Management | Implemented |
| Job Management | Implemented |
| Application Management | Implemented |
| Interview Scheduling APIs | Implemented |
| AI Resume Analysis | Implemented |
| Email Infrastructure | Implemented |
| Interview Invitation Workflow | Integration and end-to-end testing in progress |
| Frontend Development | In progress |
| Deployment | Planned |

## Security

- Environment variables are used for sensitive configuration.
- API credentials and secrets should never be committed to version control.
- Authentication uses JWT.
- Passwords are hashed using bcrypt.

Ensure `.env`, uploaded private files, and other sensitive configuration are excluded through `.gitignore`.

## Project Objective

The goal of Wen? is to build a structured, intelligent, and efficient recruitment workflow that reduces manual coordination and supports better hiring decisions.

**Wen? — Smarter Scheduling. Better Hiring.**
