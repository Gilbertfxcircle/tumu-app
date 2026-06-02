# Delta Plax ScholarGrid - Architecture Overview

## System Architecture

```
+-------------------+     +-------------------+     +-------------------+
|                   |     |                   |     |                   |
|   React Frontend  |<--->|   Nginx Reverse   |<--->|   FastAPI Backend  |
|   (PWA + Vite)    |     |      Proxy        |     |   (Python 3.11)   |
|                   |     |                   |     |                   |
+-------------------+     +-------------------+     +--------+----------+
                                                             |
                                                             v
                                                    +-------------------+
                                                    |                   |
                                                    |   PostgreSQL 16   |
                                                    |   (Primary DB)    |
                                                    |                   |
                                                    +-------------------+
```

## Technology Stack

### Frontend
- **Framework**: React 18 with TypeScript (strict mode)
- **Build Tool**: Vite 5
- **UI Library**: Material UI (MUI) v5
- **State Management**: React Context API
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Forms**: React Hook Form
- **Charts**: Recharts
- **Date Handling**: Day.js
- **Export**: xlsx (Excel), jsPDF (PDF)
- **PWA**: Vite PWA Plugin (service worker, offline support)

### Backend
- **Framework**: FastAPI (async Python)
- **ORM**: SQLAlchemy 2.0 (async)
- **Migrations**: Alembic
- **Auth**: python-jose (JWT), passlib (bcrypt)
- **Validation**: Pydantic v2
- **Server**: Uvicorn (ASGI)
- **File Handling**: aiofiles, python-multipart
- **Reports**: openpyxl (Excel), ReportLab (PDF)

### Database
- **Primary**: PostgreSQL 16 (production)
- **Fallback**: SQLite with aiosqlite (development)
- **Async Driver**: asyncpg (PostgreSQL)

### Infrastructure
- **Containerization**: Docker
- **Orchestration**: Docker Compose
- **Reverse Proxy**: Nginx
- **CI/CD**: GitHub Actions (planned)

## Project Structure

```
delta-plax-scholargrid/
|-- frontend/                 # React PWA Frontend
|   |-- public/               # Static assets
|   |-- src/
|   |   |-- assets/           # Images, fonts
|   |   |-- components/       # Reusable UI components
|   |   |-- contexts/         # React Context providers
|   |   |-- hooks/            # Custom React hooks
|   |   |-- layouts/          # Page layouts
|   |   |-- pages/            # Route page components
|   |   |-- services/         # API service layer
|   |   |-- types/            # TypeScript type definitions
|   |   |-- utils/            # Utility functions
|   |   |-- App.tsx           # Main app component
|   |   |-- main.tsx          # Entry point
|   |   +-- theme.ts          # MUI theme configuration
|   |-- index.html
|   |-- vite.config.ts
|   +-- tsconfig.json
|
|-- backend/                  # FastAPI Backend
|   |-- app/
|   |   |-- api/              # API route handlers
|   |   |   |-- v1/           # API version 1
|   |   |   |   |-- endpoints/
|   |   |   |   +-- router.py
|   |   |   +-- deps.py       # Dependencies (auth, db)
|   |   |-- core/             # Core configuration
|   |   |   |-- config.py     # Settings
|   |   |   +-- security.py   # JWT, password hashing
|   |   |-- db/               # Database layer
|   |   |   |-- base.py       # SQLAlchemy base
|   |   |   +-- session.py    # Database session
|   |   |-- models/           # SQLAlchemy models
|   |   |-- schemas/          # Pydantic schemas
|   |   |-- services/         # Business logic
|   |   |-- migrations/       # Alembic migrations
|   |   +-- main.py           # FastAPI app entry
|   |-- requirements.txt
|   |-- alembic.ini
|   +-- .env.example
|
|-- docker/                   # Docker configuration
|   |-- Dockerfile.frontend
|   |-- Dockerfile.backend
|   |-- docker-compose.yml
|   +-- nginx.conf
|
|-- docs/                     # Documentation
|   |-- README.md
|   |-- API.md
|   |-- DEPLOYMENT.md
|   +-- ARCHITECTURE.md
|
|-- package.json              # Root workspace config
|-- .gitignore
+-- README.md
```

## Design Patterns

### Backend Patterns

1. **Repository Pattern**: Data access is abstracted through service classes
2. **Dependency Injection**: FastAPI's `Depends()` for clean dependency management
3. **Schema Separation**: Request/Response schemas separate from DB models
4. **Async Everything**: All I/O operations are async for performance
5. **Middleware Pipeline**: CORS, authentication, error handling via middleware

### Frontend Patterns

1. **Component Composition**: Small, reusable components composed into pages
2. **Container/Presenter**: Logic separation from UI rendering
3. **Context Providers**: Global state via React Context (auth, theme, notifications)
4. **Service Layer**: API calls abstracted into service modules
5. **Protected Routes**: Route guards based on authentication and role

### Security

1. **JWT Authentication**: Stateless token-based auth with refresh tokens
2. **Role-Based Access Control (RBAC)**: Permissions tied to user roles
3. **Password Hashing**: bcrypt with salt rounds
4. **CORS**: Restricted to known origins
5. **Input Validation**: Pydantic models validate all incoming data
6. **SQL Injection Prevention**: SQLAlchemy ORM with parameterized queries

## Data Flow

```
User Action --> React Component --> API Service --> Axios Request
    --> Nginx Proxy --> FastAPI Router --> Dependency Check (Auth)
    --> Service Layer --> SQLAlchemy ORM --> PostgreSQL
    --> Response Schema --> JSON Response --> React State Update --> UI Render
```

## Scalability Considerations

- Stateless backend allows horizontal scaling
- Database connection pooling via SQLAlchemy
- Nginx load balancing for multiple backend instances
- PWA caching for reduced server load
- Async operations for high concurrency

---

*Building Smart Solutions for Smart Institutions*

(c) 2026-2035 Delta Plax Technologies
