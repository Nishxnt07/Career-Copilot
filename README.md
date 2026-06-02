# AI Career Copilot

A production-ready, full-stack AI platform that helps students and job seekers analyze resumes for ATS compatibility, match against job descriptions, prepare for interviews, and receive personalized career insights.

![Tech Stack](https://img.shields.io/badge/Next.js-15-black?style=flat-square)
![Express](https://img.shields.io/badge/Express-REST-green?style=flat-square)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square)

## Features

- **Authentication** — Register, login, logout, forgot/reset password with JWT
- **ATS Resume Analyzer** — PDF upload, parsing, ATS score (0–100), keywords, skills, recommendations
- **Job Description Matching** — Compare resume vs JD, match %, skill gaps, improvements
- **AI Interview Prep** — Technical, behavioral, HR questions with AI feedback
- **Career Insights** — Skill gaps, learning roadmap, technology recommendations
- **Dashboard** — Stats, charts, history, profile management
- **AWS S3** — Secure resume storage (with local fallback for development)

## Project Structure

```
ai-career-copilot/
├── package.json             # Root scripts — run both apps with one command
├── backend/                 # Express REST API
│   └── src/
│       ├── config/          # DB, S3
│       ├── controllers/     # MVC controllers
│       ├── middleware/      # Auth, validation, errors
│       ├── models/          # Mongoose schemas
│       ├── routes/          # API routes
│       ├── services/        # AI, S3, PDF parser
│       └── index.ts
├── frontend/                # Next.js 15 App Router
│   └── src/
│       ├── app/             # Pages (landing, auth, dashboard)
│       ├── components/      # UI, layout, shared
│       ├── lib/             # API client, utils
│       └── store/           # Zustand auth state
└── README.md
```

## Database Schemas

| Collection | Purpose |
|------------|---------|
| `users` | Auth, profile, password reset tokens |
| `resumes` | PDF metadata, S3 keys, parsed text |
| `atsreports` | ATS scores, keywords, skills, recommendations |
| `jobdescriptions` | Saved JDs with extracted skills |
| `interviewsessions` | Questions, answers, AI feedback, progress |
| `careerinsights` | Skill gaps, roadmap, recommendations |

## API Routes

### Auth (`/api/auth`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/register` | Create account |
| POST | `/login` | Get JWT |
| GET | `/me` | Current user (protected) |
| PUT | `/profile` | Update profile |
| POST | `/forgot-password` | Request reset |
| POST | `/reset-password` | Reset with token |

### Resumes (`/api/resumes`) — all protected
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/dashboard` | Dashboard stats |
| POST | `/upload` | Upload PDF |
| GET | `/` | List resumes |
| POST | `/analyze` | ATS analysis |
| POST | `/match` | JD matching |
| GET | `/reports` | List reports |
| POST | `/insights` | Generate career insights |

### Interviews (`/api/interviews`) — all protected
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/` | Create session |
| GET | `/` | List sessions |
| POST | `/:id/answer` | Submit answer + AI feedback |

## Quick Start (Local Development)

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- OpenAI API key (optional — mock data used without it)

### 1. Environment files

```bash
# Backend
cp backend/.env.example backend/.env
# Edit backend/.env — MONGODB_URI, JWT_SECRET, etc.

# Frontend
cp frontend/.env.example frontend/.env.local
```

### 2. Install & run (one command)

From the **project root**:

```bash
npm install
npm run dev
```

This starts **both** servers:

| Service  | URL |
|----------|-----|
| Frontend | http://localhost:3000 |
| Backend  | http://localhost:5000 |

Press `Ctrl+C` once to stop both.

**VS Code:** Terminal → Run Task → **Dev: full stack**

### Run separately (optional)

```bash
npm run dev --prefix backend
npm run dev --prefix frontend
```

## Environment Variables

### Backend (`.env`)

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret for signing tokens |
| `OPENAI_API_KEY` | OpenAI API key for AI features |
| `AWS_*` | S3 credentials (optional locally) |
| `FRONTEND_URL` | CORS origin (e.g. `http://localhost:3000`) |

### Frontend (`.env.local`)

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Backend API URL |

## Deployment

### Frontend — Vercel

1. Push repo to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Set root directory to `frontend`
4. Add `NEXT_PUBLIC_API_URL` → your production API URL
5. Deploy

### Backend — Render

1. Create Web Service on [Render](https://render.com)
2. Root directory: `backend`
3. Build: `npm install && npm run build`
4. Start: `npm start`
5. Add environment variables from `.env.example`
6. Use MongoDB Atlas for production database

### AWS S3 Setup

1. Create S3 bucket with private access
2. Create IAM user with `s3:PutObject`, `s3:GetObject`, `s3:DeleteObject`
3. Set `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, `AWS_S3_BUCKET`

Without AWS credentials, resumes are stored locally in `backend/uploads/`.

## Production Best Practices

- Use strong `JWT_SECRET` (32+ random characters)
- Enable MongoDB Atlas IP allowlist and encryption at rest
- Set `NODE_ENV=production`
- Use HTTPS everywhere
- Rate-limit API endpoints in production
- Never commit `.env` files
- Configure S3 bucket policies and CORS
- Monitor with logging (e.g. Datadog, Logtail)
- Use OpenAI usage limits and caching for cost control

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 15, TypeScript, Tailwind CSS, ShadCN-style UI, Framer Motion, Recharts |
| Backend | Node.js, Express, Mongoose |
| Database | MongoDB Atlas |
| Auth | JWT, bcrypt |
| Storage | AWS S3 |
| AI | OpenAI GPT-4o-mini |

## License

MIT — Built for portfolio and learning purposes.
