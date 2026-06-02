# DELTA PLAX SCHOLARGRID™

> *Building Smart Solutions for Smart Institutions*

**Delta Plax ScholarGrid** is a comprehensive Education Operating System (EduOS) that digitizes and streamlines all aspects of school management. From student enrollment to report card generation, from fee management to library tracking, ScholarGrid provides a unified platform for modern educational institutions.

Developed by **Delta Plax Technologies** (founded by Tumusiime Gilbert).

---

## Features

- **Student Management** - Enrollment, profiles, academic records, promotions
- **Staff Management** - Teacher profiles, assignments, workload management
- **Academic Management** - Classes, subjects, curriculum, timetables
- **Grading System** - Marks entry, grade computation, report cards (PDF export)
- **Attendance Tracking** - Daily attendance with reports and notifications
- **Financial Management** - Fee structures, payments, receipts, balance tracking
- **Examination Management** - Exam scheduling, marks entry, result publication
- **Library Management** - Book catalog, lending, returns, overdue tracking
- **Communication** - Announcements, messaging, parent notifications
- **Analytics Dashboard** - Real-time statistics, charts, data-driven insights
- **Data Export** - Excel and PDF reports for all modules
- **PWA Support** - Works offline, installable on any device

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + TypeScript + Vite + Material UI |
| Backend | FastAPI (Python 3.11) + SQLAlchemy 2.0 |
| Database | PostgreSQL 16 (primary) / SQLite (dev fallback) |
| Auth | JWT (python-jose) + bcrypt |
| Deployment | Docker + Nginx |
| PWA | Vite PWA Plugin + Service Worker |

## Quick Start

### Prerequisites

- Node.js 20+
- Python 3.11+
- PostgreSQL 16 (or use SQLite for development)
- Docker and Docker Compose (optional)

### Development Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-org/delta-plax-scholargrid.git
   cd delta-plax-scholargrid
   ```

2. **Frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

3. **Backend**:
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   cp .env.example .env
   # Edit .env with your database credentials
   alembic upgrade head
   uvicorn app.main:app --reload --port 8000
   ```

4. **Access**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs

### Docker Setup

```bash
# Build and start all services
docker-compose -f docker/docker-compose.yml up --build

# Access via nginx
# Frontend: http://localhost
# API: http://localhost/api
```

## Project Structure

```
delta-plax-scholargrid/
|-- frontend/          # React PWA (TypeScript + Vite + MUI)
|-- backend/           # FastAPI (Python + SQLAlchemy)
|-- docker/            # Docker configs (Compose, Nginx)
|-- docs/              # Documentation
+-- package.json       # Root workspace config
```

## Documentation

- [Project Overview](docs/README.md)
- [API Documentation](docs/API.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
- [Architecture](docs/ARCHITECTURE.md)

## User Roles

| Role | Access Level |
|------|-------------|
| Super Admin | Full system control |
| School Admin | School-level management |
| Teacher | Academic operations (grades, attendance) |
| Student | View personal academic data |
| Parent | Monitor child progress |
| Bursar | Financial operations |
| Librarian | Library management |

## Branding

- **System**: Delta Plax ScholarGrid™
- **Company**: Delta Plax Technologies
- **Colors**: Primary `#1565C0`, Accent `#1E88E5`
- **Slogan**: "Building Smart Solutions for Smart Institutions"

## License

PROPRIETARY - All Rights Reserved

(c) 2026-2035 Delta Plax Technologies

---

*Delta Plax ScholarGrid™ - The Education Operating System*
