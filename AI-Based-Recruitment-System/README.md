# AI Recruitment System (FastAPI + React)

This repository now uses a custom full-stack architecture:

- `backend/`: FastAPI REST API
- `frontend/`: React + Tailwind SaaS dashboard

All Streamlit UI code has been removed.

## Project Structure

```text
AI-Based-Recruitment-System/
|- backend/
|  |- app/
|  |  |- core/
|  |  |- db/
|  |  |- models/
|  |  |- routers/
|  |  |- services/
|  |  |- main.py
|  |- data/
|  |- requirements.txt
|- frontend/
|  |- src/
|  |  |- api/
|  |  |- components/
|  |  |- context/
|  |  |- pages/
|  |  |- App.jsx
|  |  |- main.jsx
|  |- package.json
|- Dockerfile
```

## Backend (FastAPI)

### Features

- Login endpoint for dashboard authentication
- Resume upload and parsing (PDF)
- Candidate profile creation
- Job listing management
- AI-style candidate scoring endpoint
- Interview scheduling
- Dashboard analytics data for charts/cards

### API Endpoints

Base URL: `http://localhost:8000/api/v1`

- `POST /resumes/upload` - Upload and parse resume PDF
- `POST /auth/login` - Authenticate user and return access token
- `POST /auth/register` - Create account with username/password
- `POST /auth/forgot-password` - Set a new password for an existing username
- `GET /resumes/{resume_id}` - Get parsed resume details
- `POST /candidates` - Create candidate profile
- `GET /candidates` - List candidates
- `GET /candidates/{candidate_id}` - Get candidate
- `POST /jobs` - Create job listing
- `GET /jobs` - List jobs
- `GET /jobs/{job_id}` - Get job
- `POST /scoring/evaluate` - Score candidate for a job
- `GET /scoring/history` - Score history
- `POST /scheduler/interviews` - Schedule interview
- `GET /scheduler/interviews` - List interviews
- `GET /analytics/dashboard` - Dashboard cards/charts payload
- `POST /notifications/analysis-email` - Send analysis result email to candidate from HR account

### Run Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Swagger docs: `http://localhost:8000/docs`

HR SMTP configuration for auto-email after analysis:

```bash
RECRUIT_SMTP_HOST=smtp.gmail.com
RECRUIT_SMTP_PORT=587
RECRUIT_SMTP_USERNAME=hr@example.com
RECRUIT_SMTP_PASSWORD=your_app_password
```

## Frontend (React + Tailwind)

### Features

- Professional dashboard UI with dark-first design + dark mode toggle
- Login page with sign-in, create account, forgot password, and protected routes
- Sidebar navigation:
  - Dashboard
  - Candidates
  - Jobs
  - Analytics
  - Settings
  - Scheduler
  - Resume Screening
- Resume Screening page:
  - Drag & drop PDF upload
  - Candidate Intake auto-filled from resume text extraction
  - In-app PDF preview
  - AI analysis results (score, skills, summary, recommendation badge)
  - Automatically sends analysis result email to candidate using HR SMTP account
- Dashboard page:
  - Stats cards
  - Hiring trends chart
  - Candidate sources chart
  - Pipeline chart
- Forms for jobs and interview scheduling
- Axios API integration and modular components

### Run Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

Create `.env` from `frontend/.env.example`:

```bash
VITE_API_BASE_URL=http://localhost:8000/api/v1
```


## Docker (Backend)

```bash
docker build -t ai-recruitment-api .
docker run -p 8000:8000 ai-recruitment-api
```

## Notes

- Backend persistence uses JSON files in `backend/data/` for starter simplicity.
- Replace services with a real database and model provider for production.
