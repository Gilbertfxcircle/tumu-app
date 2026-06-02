# Delta Plax ScholarGrid - Project Documentation

## Overview

**Delta Plax ScholarGrid** is a comprehensive Education Operating System designed to digitize and streamline all aspects of school management. Built by Delta Plax Technologies (founded by Tumusiime Gilbert), ScholarGrid provides smart solutions for smart institutions.

## System Architecture

ScholarGrid follows a modern full-stack architecture:

- **Frontend**: React 18 + TypeScript + Vite + Material UI (PWA-enabled)
- **Backend**: FastAPI (Python 3.11) with async support
- **Database**: PostgreSQL 16 (primary) with SQLite fallback for development
- **Deployment**: Docker containers with Nginx reverse proxy

## Core Modules

1. **Authentication & Authorization** - JWT-based auth with role-based access control
2. **Student Management** - Enrollment, profiles, academic records
3. **Staff Management** - Teacher profiles, assignments, schedules
4. **Academic Management** - Classes, subjects, curriculum, grading
5. **Financial Management** - Fee structures, payments, invoicing
6. **Communication** - Announcements, messaging, notifications
7. **Reporting & Analytics** - Dashboards, report cards, data exports
8. **Library Management** - Book catalog, lending, returns
9. **Attendance Tracking** - Daily attendance, reports, notifications
10. **Examination Management** - Exam scheduling, grading, results

## User Roles

- **Super Admin** - Full system control
- **School Admin** - School-level management
- **Teacher** - Academic operations
- **Student** - Personal academic view
- **Parent** - Child monitoring
- **Bursar** - Financial operations
- **Librarian** - Library operations

## Getting Started

See the root [README.md](../README.md) for setup instructions.

## Additional Documentation

- [API Documentation](./API.md)
- [Deployment Guide](./DEPLOYMENT.md)
- [Architecture Overview](./ARCHITECTURE.md)

---

*Building Smart Solutions for Smart Institutions*

(c) 2026-2035 Delta Plax Technologies
