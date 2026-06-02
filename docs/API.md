# Delta Plax ScholarGrid - API Documentation

## Base URL

```
Development: http://localhost:8000/api
Production: https://your-domain.com/api
```

## Authentication

All API endpoints (except login and public routes) require a valid JWT token in the Authorization header:

```
Authorization: Bearer <access_token>
```

## API Endpoints

### Authentication (`/api/auth`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | User login |
| POST | `/api/auth/register` | Register new user (admin only) |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/logout` | Invalidate token |
| GET | `/api/auth/me` | Get current user profile |
| PUT | `/api/auth/change-password` | Change password |

### Students (`/api/students`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/students` | List all students |
| POST | `/api/students` | Create student |
| GET | `/api/students/{id}` | Get student details |
| PUT | `/api/students/{id}` | Update student |
| DELETE | `/api/students/{id}` | Delete student |
| GET | `/api/students/{id}/grades` | Get student grades |
| GET | `/api/students/{id}/attendance` | Get student attendance |

### Teachers (`/api/teachers`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/teachers` | List all teachers |
| POST | `/api/teachers` | Create teacher |
| GET | `/api/teachers/{id}` | Get teacher details |
| PUT | `/api/teachers/{id}` | Update teacher |
| DELETE | `/api/teachers/{id}` | Delete teacher |
| GET | `/api/teachers/{id}/classes` | Get teacher's classes |

### Classes (`/api/classes`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/classes` | List all classes |
| POST | `/api/classes` | Create class |
| GET | `/api/classes/{id}` | Get class details |
| PUT | `/api/classes/{id}` | Update class |
| DELETE | `/api/classes/{id}` | Delete class |
| GET | `/api/classes/{id}/students` | Get students in class |

### Subjects (`/api/subjects`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/subjects` | List all subjects |
| POST | `/api/subjects` | Create subject |
| GET | `/api/subjects/{id}` | Get subject details |
| PUT | `/api/subjects/{id}` | Update subject |
| DELETE | `/api/subjects/{id}` | Delete subject |

### Grades (`/api/grades`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/grades` | List grades |
| POST | `/api/grades` | Create/update grade |
| GET | `/api/grades/report/{student_id}` | Generate report card |

### Attendance (`/api/attendance`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/attendance` | Get attendance records |
| POST | `/api/attendance` | Mark attendance |
| GET | `/api/attendance/report` | Attendance report |

### Finance (`/api/finance`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/finance/fees` | List fee structures |
| POST | `/api/finance/fees` | Create fee structure |
| GET | `/api/finance/payments` | List payments |
| POST | `/api/finance/payments` | Record payment |
| GET | `/api/finance/invoices/{id}` | Get invoice |

### Reports (`/api/reports`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reports/dashboard` | Dashboard statistics |
| GET | `/api/reports/academic` | Academic reports |
| GET | `/api/reports/financial` | Financial reports |
| GET | `/api/reports/export` | Export data (Excel/PDF) |

## Error Responses

All errors follow this format:

```json
{
  "detail": "Error message description",
  "status_code": 400
}
```

## Pagination

List endpoints support pagination:

```
GET /api/students?page=1&per_page=20&search=john
```

## Interactive Documentation

When running in development mode, interactive API docs are available at:

- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

---

*Delta Plax ScholarGrid API v1.0*

(c) 2026-2035 Delta Plax Technologies
