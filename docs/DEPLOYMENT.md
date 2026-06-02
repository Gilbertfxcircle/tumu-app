# Delta Plax ScholarGrid - Deployment Guide

## Deployment Options

ScholarGrid supports multiple deployment scenarios:

1. **Docker (Recommended)** - Full containerized deployment
2. **Linux Server** - Direct deployment on Ubuntu/Debian
3. **Windows Server** - Development and small-scale deployment

---

## Docker Deployment (Recommended)

### Prerequisites

- Docker Engine 24+
- Docker Compose v2+
- Minimum 2GB RAM, 10GB disk space

### Steps

1. Clone the repository:
   ```bash
   git clone https://github.com/your-org/delta-plax-scholargrid.git
   cd delta-plax-scholargrid
   ```

2. Create environment file:
   ```bash
   cp backend/.env.example backend/.env
   # Edit .env with production values
   ```

3. Build and start services:
   ```bash
   docker-compose -f docker/docker-compose.yml up --build -d
   ```

4. Run database migrations:
   ```bash
   docker-compose -f docker/docker-compose.yml exec backend alembic upgrade head
   ```

5. Access the application:
   - Frontend: http://localhost (via nginx)
   - Backend API: http://localhost/api
   - API Docs: http://localhost/docs

### Stopping Services

```bash
docker-compose -f docker/docker-compose.yml down
```

### Viewing Logs

```bash
docker-compose -f docker/docker-compose.yml logs -f backend
```

---

## Linux Server Deployment

### Prerequisites

- Ubuntu 22.04 LTS or Debian 12
- Python 3.11+
- Node.js 20+
- PostgreSQL 16
- Nginx

### Backend Setup

1. Create virtual environment:
   ```bash
   cd backend
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   ```

2. Configure environment:
   ```bash
   cp .env.example .env
   # Edit with production values
   ```

3. Run migrations:
   ```bash
   alembic upgrade head
   ```

4. Start with systemd:
   ```ini
   # /etc/systemd/system/scholargrid-backend.service
   [Unit]
   Description=ScholarGrid Backend
   After=network.target

   [Service]
   User=www-data
   WorkingDirectory=/opt/scholargrid/backend
   Environment="PATH=/opt/scholargrid/backend/venv/bin"
   ExecStart=/opt/scholargrid/backend/venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000
   Restart=always

   [Install]
   WantedBy=multi-user.target
   ```

### Frontend Setup

1. Build the frontend:
   ```bash
   cd frontend
   npm install
   npm run build
   ```

2. Serve with Nginx (copy dist/ to web root):
   ```bash
   cp -r dist/* /var/www/scholargrid/
   ```

### Nginx Configuration

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location /api {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location / {
        root /var/www/scholargrid;
        try_files $uri $uri/ /index.html;
    }
}
```

---

## Windows Development Setup

### Prerequisites

- Python 3.11+ (from python.org)
- Node.js 20+ (from nodejs.org)
- PostgreSQL 16 (or use SQLite for development)

### Steps

1. Backend:
   ```cmd
   cd backend
   python -m venv venv
   venv\Scripts\activate
   pip install -r requirements.txt
   copy .env.example .env
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

2. Frontend:
   ```cmd
   cd frontend
   npm install
   npm run dev
   ```

---

## Environment Variables (Production)

| Variable | Description | Required |
|----------|-------------|----------|
| SECRET_KEY | Application secret key | Yes |
| DATABASE_URL | PostgreSQL connection string | Yes |
| JWT_SECRET_KEY | JWT signing key | Yes |
| JWT_ALGORITHM | JWT algorithm (default: HS256) | No |
| ACCESS_TOKEN_EXPIRE_MINUTES | Token expiry (default: 30) | No |
| CORS_ORIGINS | Allowed origins (comma-separated) | Yes |
| SMTP_HOST | Email server host | No |
| SMTP_PORT | Email server port | No |
| SMTP_USER | Email username | No |
| SMTP_PASSWORD | Email password | No |

## SSL/TLS Setup

For production, use Let's Encrypt with Certbot:

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

---

## Backup and Recovery

### Database Backup

```bash
docker-compose exec postgres pg_dump -U scholargrid scholargrid_db > backup.sql
```

### Database Restore

```bash
docker-compose exec -T postgres psql -U scholargrid scholargrid_db < backup.sql
```

---

*Building Smart Solutions for Smart Institutions*

(c) 2026-2035 Delta Plax Technologies
