# Production Deployment Guide (`docs/DEPLOYMENT.md`)

## Architecture Overview

**VIJAY'S DENTAL CARE** is built as a production-grade full-stack monorepo:
- **Frontend (`client/`):** React 18, Vite, TypeScript, Tailwind CSS, React Router v7, React Helmet Async. Builds to static assets in `client/dist/`.
- **Backend (`server/`):** Node.js LTS, Express, TypeScript, Zod, Helmet, CORS, PDFKit, `node:sqlite` (SQLite 3 with WAL journal mode). Builds to `server/dist/`.

---

## Prerequisites

- Node.js version **20.x or 22.x LTS**
- npm version **9.x or higher**
- Process manager (e.g., `PM2`, `systemd`, or Docker)
- Reverse proxy (e.g., `Nginx`, `Caddy`, or Cloudflare)

---

## 1. Step-by-Step Production Build

```bash
# Clone the repository
git clone https://github.com/shanmukh00006/DentalCare-.git
cd DentalCare-

# Install dependencies across all workspaces
npm install

# Run database migrations and seed baseline clinic data
npm run db:seed

# Run type check and automated test suite (including concurrency checks)
npm run typecheck
npm run test

# Build production artifacts for both backend and frontend
npm run build
```

---

## 2. Process Manager Setup (PM2)

Create an `ecosystem.config.cjs` in the root:

```javascript
module.exports = {
  apps: [
    {
      name: 'vijay-dental-api',
      script: './server/dist/index.js',
      cwd: './server',
      instances: 1, // SQLite operates with optimal concurrency on a single instance with WAL mode
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      env_production: {
        NODE_ENV: 'production',
        PORT: 5000,
        DATABASE_PATH: './vijay_dental.db',
        CLIENT_ORIGIN: 'https://vijaydentalcare.com',
        SESSION_SECRET: 'REPLACE_WITH_STRONG_RANDOM_SECRET_KEY',
        ADMIN_LOGIN_EMAIL: 'vijaydental2026@gmail.com',
        ADMIN_NOTIFICATION_EMAIL: 'vijaydental2026@gmail.com',
        DOCTOR_PUBLIC_EMAIL: 'drjaganmohanvelaga@gmail.com'
      }
    }
  ]
};
```

Start the service:
```bash
pm2 start ecosystem.config.cjs --env production
pm2 save
pm2 startup
```

---

## 3. Reverse Proxy Configuration (Nginx)

Example Nginx virtual host configuration:

```nginx
server {
    listen 80;
    server_name vijaydentalcare.com www.vijaydentalcare.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name vijaydentalcare.com www.vijaydentalcare.com;

    ssl_certificate /etc/letsencrypt/live/vijaydentalcare.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/vijaydentalcare.com/privkey.pem;

    # Static Frontend
    root /var/www/dental-hospital/client/dist;
    index index.html;

    # Client-side routing fallback
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Backend API Reverse Proxy
    location /api/ {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Static assets caching
    location ~* \.(js|css|png|jpg|jpeg|gif|svg|ico|woff|woff2)$ {
        expires 30d;
        add_header Cache-Control "public, no-transform";
    }
}
```

---

## 4. Health Check & Monitoring

- Public API Health Endpoint:
  `GET https://vijaydentalcare.com/api/health`
  Response format:
  ```json
  {
    "status": "healthy",
    "timestamp": "2026-11-25T18:00:00.000Z",
    "hospital": "VIJAY'S DENTAL CARE",
    "location": "Addanki, Andhra Pradesh"
  }
  ```
