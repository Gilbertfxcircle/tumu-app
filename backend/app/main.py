"""Delta Plax ScholarGrid - FastAPI Application Entry Point."""

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import init_db
from app.middleware.audit import AuditMiddleware
from app.middleware.security import SecurityMiddleware
from app.routes import auth, installation, students, staff, attendance, schools, backup, dashboard, finance, examination, library, academic, timetable, communication, discipline, dormitory, transport, clinic, inventory, visitors, hr, payroll, parent_portal

logger = logging.getLogger(__name__)

_JWT_DEFAULT_SECRET = "change-this-to-a-secure-secret-key-in-production"


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan handler - initialize DB on startup."""
    # Validate JWT secret at startup
    if settings.JWT_SECRET_KEY == _JWT_DEFAULT_SECRET:
        if not settings.DEBUG:
            raise RuntimeError(
                "JWT_SECRET_KEY is set to the default placeholder. "
                "Set a secure JWT_SECRET_KEY environment variable for production."
            )
        else:
            logger.warning(
                "JWT_SECRET_KEY is using the default placeholder. "
                "This is acceptable in DEBUG mode but must be changed for production."
            )

    await init_db()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Education Operating System - Complete School Management Platform",
    lifespan=lifespan,
)

# CORS middleware - disable credentials if wildcard origin is configured
allow_credentials = True
if "*" in settings.CORS_ORIGINS:
    allow_credentials = False

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=allow_credentials,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Custom middleware
app.add_middleware(AuditMiddleware)
app.add_middleware(SecurityMiddleware)

# Include routers with API v1 prefix
API_PREFIX = "/api/v1"

app.include_router(auth.router, prefix=API_PREFIX)
app.include_router(installation.router, prefix=API_PREFIX)
app.include_router(students.router, prefix=API_PREFIX)
app.include_router(staff.router, prefix=API_PREFIX)
app.include_router(attendance.router, prefix=API_PREFIX)
app.include_router(schools.router, prefix=API_PREFIX)
app.include_router(backup.router, prefix=API_PREFIX)
app.include_router(dashboard.router, prefix=API_PREFIX)
app.include_router(finance.router, prefix=API_PREFIX)
app.include_router(examination.router, prefix=API_PREFIX)
app.include_router(examination.report_card_router, prefix=API_PREFIX)
app.include_router(library.router, prefix=API_PREFIX)
app.include_router(academic.router, prefix=API_PREFIX)
app.include_router(timetable.router, prefix=API_PREFIX)
app.include_router(communication.router, prefix=API_PREFIX)
app.include_router(discipline.router, prefix=API_PREFIX)
app.include_router(dormitory.router, prefix=API_PREFIX)
app.include_router(transport.router, prefix=API_PREFIX)
app.include_router(clinic.router, prefix=API_PREFIX)
app.include_router(inventory.router, prefix=API_PREFIX)
app.include_router(visitors.router, prefix=API_PREFIX)
app.include_router(hr.router, prefix=API_PREFIX)
app.include_router(payroll.router, prefix=API_PREFIX)
app.include_router(parent_portal.router, prefix=API_PREFIX)


@app.get("/")
async def root():
    """Root endpoint - health check."""
    return {
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "status": "running",
    }


@app.get("/health")
async def health():
    """Health check endpoint."""
    return {"status": "healthy"}
