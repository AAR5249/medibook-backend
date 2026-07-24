# MediBook - Smart Healthcare Appointment System

A production-ready microservices-based backend for a Smart Healthcare Appointment System, demonstrating enterprise-grade architecture patterns, deployment strategies, and monitoring capabilities.

## Overview

**MediBook** is built with a **microservices architecture** featuring 4 independent services communicating through an API Gateway, with PostgreSQL for persistent storage and Redis for caching and message brokering.

### Key Features
- ✅ **Microservices Architecture** (Auth, Appointments, Notifications, API Gateway)
- ✅ **JWT Authentication** with refresh token rotation and Redis-based token blacklist
- ✅ **Real-time Events** via Redis Pub/Sub for appointment notifications
- ✅ **Email Notifications** integrated with appointment lifecycle events
- ✅ **Production-grade** with 80%+ test coverage, comprehensive logging, and error handling
- ✅ **Container-ready** with multi-stage Dockerfiles and docker-compose orchestration
- ✅ **Kubernetes-ready** with full manifests for cloud-native deployment
- ✅ **CI/CD Pipeline** with Jenkins for automated build, test, and deploy
- ✅ **Infrastructure as Code** with Ansible playbooks for VPS setup
- ✅ **Comprehensive Monitoring** with Prometheus metrics and Grafana dashboards
- ✅ **API Documentation** with Swagger/OpenAPI at `/api-docs`

---

## Architecture

### System Context Diagram
```
┌─────────────────────────────────────────────────────────────┐
│                   MediBook System                           │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │   Patients   │  │   Doctors    │  │ Admin Dashboard  │  │
│  └──────┬───────┘  └──────┬───────┘  └────────┬─────────┘  │
│         │                 │                    │            │
│         └─────────────────┼────────────────────┘            │
│                           │                                  │
│                    ┌──────▼──────┐                          │
│                    │  API Gateway │ (Port 8000)             │
│                    │   + Swagger  │                          │
│                    └──────┬──────┘                          │
│        ┌───────────────┬──┴──────┬──────────────┐           │
│        │               │         │              │           │
│   ┌────▼───┐    ┌─────▼──┐ ┌───▼──┐    ┌─────▼───┐       │
│   │  Auth  │    │ Appt   │ │Notif │    │ (Future)│       │
│   │Service │    │Service │ │Svc   │    │         │       │
│   │(8001)  │    │(8002)  │ │(8003)│    │         │       │
│   └────┬───┘    └─────┬──┘ └───┬──┘    └─────────┘       │
│        │              │        │                           │
│        └──────────────┼────────┘                           │
│                       │                                     │
│        ┌──────────────┼──────────────┐                     │
│        │              │              │                     │
│   ┌────▼────┐    ┌───▼────┐    ┌───▼────┐                │
│   │PostgreSQL│   │ Redis   │    │ Logs   │                │
│   │  (DB)    │   │(Cache/  │    │Storage │                │
│   └──────────┘   │PubSub)  │    └────────┘                │
│                  └─────────┘                               │
└─────────────────────────────────────────────────────────────┘
```

### Container Architecture
```
Docker Container
├── api-gateway/src/index.ts        (Port 8000)
│   ├── Routes to Auth Service
│   ├── Routes to Appointment Service
│   ├── Routes to Notification Service
│   └── Swagger UI Documentation
│
├── auth-service/src/index.ts       (Port 8001)
│   ├── Register: POST /auth/register
│   ├── Login: POST /auth/login
│   ├── Refresh: POST /auth/refresh
│   └── Logout: POST /auth/logout
│
├── appointment-service/src/index.ts (Port 8002)
│   ├── List: GET /appointments
│   ├── Create: POST /appointments
│   ├── Update: PATCH /appointments/:id
│   └── Slots: GET /appointments/slots/:doctorId
│
└── notification-service/src/index.ts (Port 8003)
    ├── Get: GET /notifications/:userId
    ├── Mark Read: PATCH /notifications/:id/read
    └── Event Listener: Subscribes to Redis Pub/Sub
```

---

## Tech Stack

| Component | Technology | Version |
|-----------|-----------|---------|
| **Runtime** | Node.js | 20.x |
| **Language** | TypeScript | 5.3+ |
| **Framework** | Express.js | 4.18+ |
| **Database** | PostgreSQL | 15 |
| **Cache/PubSub** | Redis | 7 |
| **ORM** | Prisma | 5.7+ |
| **Validation** | Zod | 3.22+ |
| **Authentication** | JWT | jsonwebtoken 9.1+ |
| **Testing** | Jest + Supertest | 29.7+ |
| **Logging** | Winston | 3.11+ |
| **Metrics** | Prometheus client | 15.0+ |
| **API Docs** | Swagger/OpenAPI | 6.2+ |
| **Containerization** | Docker & Compose | Latest |
| **Orchestration** | Kubernetes | 1.24+ |
| **CI/CD** | Jenkins | 2.x |
| **IaC** | Ansible | 2.x |
| **Monitoring** | Prometheus + Grafana | Latest |

---

## Quick Start

### Prerequisites
- Docker & Docker Compose (or Node.js 20+, PostgreSQL 15, Redis 7)
- pnpm (npm install -g pnpm)
- Git

### Local Development (Docker)

```bash
# Clone the repository
git clone https://github.com/your-org/medibook.git
cd medibook

# Start all services with docker-compose
docker-compose up -d

# Wait for services to be healthy (30 seconds)
sleep 30

# Verify services are running
docker-compose ps

# Check API Gateway health
curl http://localhost:8000/health

# Access Swagger UI
open http://localhost:8000/api-docs
```

### Local Development (Node.js)

```bash
# Install dependencies
pnpm install

# Create .env files for each service (copy from .env.example)
cp services/auth-service/.env.example services/auth-service/.env
cp services/appointment-service/.env.example services/appointment-service/.env
cp services/notification-service/.env.example services/notification-service/.env
cp services/api-gateway/.env.example services/api-gateway/.env

# Run database migrations
pnpm -r prisma:migrate

# Start services in development mode
pnpm dev

# In separate terminals:
cd services/auth-service && pnpm dev          # Port 8001
cd services/appointment-service && pnpm dev   # Port 8002
cd services/notification-service && pnpm dev  # Port 8003
cd services/api-gateway && pnpm dev           # Port 8000
```

---

## Project Structure

```
medibook/
├── packages/shared/                  # Shared types, schemas, middleware
│   ├── src/
│   │   ├── types.ts                 # Type definitions
│   │   ├── schemas.ts               # Zod validation schemas
│   │   └── middleware.ts            # Express middleware (JWT, error handling)
│   └── package.json
│
├── services/
│   │
│   ├── api-gateway/                 # API Gateway & Router
│   │   ├── src/
│   │   │   ├── config/swagger.ts    # Swagger configuration
│   │   │   ├── utils/
│   │   │   │   ├── logger.ts        # Winston logger
│   │   │   │   └── metrics.ts       # Prometheus metrics
│   │   │   └── index.ts             # Express app & route proxying
│   │   ├── .env.example
│   │   └── package.json
│   │
│   ├── auth-service/                # Authentication Service
│   │   ├── src/
│   │   │   ├── services/
│   │   │   │   ├── authService.ts   # Business logic
│   │   │   │   └── __tests__/       # Unit tests
│   │   │   ├── routes/authRoutes.ts # Express routes
│   │   │   ├── utils/
│   │   │   │   ├── logger.ts
│   │   │   │   ├── database.ts      # Prisma client
│   │   │   │   ├── redis.ts         # Redis client
│   │   │   │   └── metrics.ts
│   │   │   └── index.ts
│   │   ├── prisma/schema.prisma     # Database schema
│   │   ├── jest.config.js
│   │   ├── .env.example
│   │   └── package.json
│   │
│   ├── appointment-service/         # Appointment Management
│   │   ├── src/
│   │   │   ├── services/appointmentService.ts
│   │   │   ├── routes/appointmentRoutes.ts
│   │   │   ├── utils/
│   │   │   │   ├── messageBroker.ts # Redis Pub/Sub
│   │   │   │   └── ...
│   │   │   └── index.ts
│   │   ├── prisma/schema.prisma
│   │   ├── .env.example
│   │   └── package.json
│   │
│   └── notification-service/        # Notifications & Emails
│       ├── src/
│       │   ├── services/notificationService.ts
│       │   ├── routes/notificationRoutes.ts
│       │   ├── utils/
│       │   │   ├── emailService.ts  # Nodemailer
│       │   │   ├── eventListener.ts # Redis subscriber
│       │   │   └── ...
│       │   └── index.ts
│       ├── prisma/schema.prisma
│       ├── .env.example
│       └── package.json
│
├── k8s/                             # Kubernetes manifests
│   ├── namespace.yaml               # MediBook namespace
│   ├── secrets.yaml                 # JWT & DB secrets
│   ├── configmap.yaml               # Configuration
│   ├── postgres-statefulset.yaml    # PostgreSQL deployment
│   ├── redis-deployment.yaml        # Redis deployment
│   ├── auth-service-deployment.yaml # Auth service + HPA
│   ├── appointment-service-deployment.yaml
│   ├── notification-service-deployment.yaml
│   └── api-gateway-deployment.yaml  # API Gateway + HPA
│
├── ansible/                         # Infrastructure as Code
│   ├── install-dependencies.yml     # Install Docker, Node, etc.
│   └── deploy-services.yml          # Deploy services & configure
│
├── docker-compose.yml               # Local development orchestration
├── Dockerfile                       # Multi-stage build for all services
├── Jenkinsfile                      # CI/CD pipeline
├── prometheus.yml                   # Prometheus scrape config
├── grafana-dashboard.json           # Grafana dashboard definition
│
├── package.json                     # Root workspace config
└── README.md                        # This file
```

---

## API Endpoints

### Authentication Service (Port 8001)

```
POST   /auth/register          Register new user (patient or doctor)
POST   /auth/login             Login and receive tokens
POST   /auth/refresh           Refresh access token
POST   /auth/logout            Logout and blacklist token
GET    /health                 Service health check
GET    /metrics                Prometheus metrics
```

### Appointment Service (Port 8002)

```
GET    /appointments           List appointments (with filters)
POST   /appointments           Create new appointment
PATCH  /appointments/:id       Update appointment status
GET    /appointments/slots/:doctorId  Get available time slots
GET    /health                 Service health check
GET    /metrics                Prometheus metrics
```

### Notification Service (Port 8003)

```
GET    /notifications/:userId  Fetch user notifications
PATCH  /notifications/:id/read Mark notification as read
GET    /health                 Service health check
GET    /metrics                Prometheus metrics
```

### API Gateway (Port 8000)

```
GET    /health                 Gateway health check
GET    /metrics                Prometheus metrics
GET    /api-docs               Swagger UI documentation
/*     (proxies to all services)
```

---

## Authentication

All requests to protected endpoints require a JWT bearer token:

```bash
# Login
curl -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "patient@example.com",
    "password": "password123"
  }'

# Response:
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc...",
    "user": { "id": "...", "email": "...", "role": "patient" }
  }
}

# Use token in subsequent requests
curl -X GET http://localhost:8000/appointments \
  -H "Authorization: Bearer eyJhbGc..."
```

---

## Environment Variables

### Required Variables

Each service needs a `.env` file. Copy from `.env.example`:

```bash
# Database
DATABASE_URL=postgresql://user:password@db:5432/medibook_db

# JWT (auth-service)
JWT_SECRET=your-super-secret-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key

# Redis (all services)
REDIS_URL=redis://redis:6379

# Message Broker (appointment & notification services)
MESSAGE_BROKER_URL=redis://redis:6379

# Email (notification-service)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# Service URLs (api-gateway)
AUTH_SERVICE_URL=http://auth-service:8001
APPOINTMENT_SERVICE_URL=http://appointment-service:8002
NOTIFICATION_SERVICE_URL=http://notification-service:8003
```

---

## Testing

### Run All Tests
```bash
pnpm test              # Run tests in all workspaces
pnpm test:coverage    # Generate coverage reports
```

### Individual Service Tests
```bash
cd services/auth-service && pnpm test
cd services/appointment-service && pnpm test
cd services/notification-service && pnpm test
```

### Coverage Threshold
All services are configured for **80%+ code coverage** minimum.

---

## Docker Deployment

### Build Images
```bash
# Build all services
docker-compose build

# Or build individual service
docker build -t medibook/auth-service:latest .
```

### Run Services
```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f api-gateway

# Stop services
docker-compose down
```

---

## Kubernetes Deployment

### Prerequisites
```bash
kubectl config use-context your-cluster
kubectl create namespace medibook
```

### Deploy to Kubernetes
```bash
# Apply all manifests
kubectl apply -f k8s/

# Or step by step
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/secrets.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/postgres-statefulset.yaml
kubectl apply -f k8s/redis-deployment.yaml
kubectl apply -f k8s/auth-service-deployment.yaml
kubectl apply -f k8s/appointment-service-deployment.yaml
kubectl apply -f k8s/notification-service-deployment.yaml
kubectl apply -f k8s/api-gateway-deployment.yaml

# Verify deployment
kubectl get pods -n medibook
kubectl get svc -n medibook

# Check API Gateway load balancer
kubectl get svc api-gateway -n medibook
```

### Scaling
```bash
# Scale services
kubectl scale deployment auth-service --replicas=3 -n medibook

# View HPA status
kubectl get hpa -n medibook
```

---

## CI/CD Pipeline (Jenkins)

### Pipeline Stages
1. **Checkout** - Clone repository
2. **Install** - Install dependencies with pnpm
3. **Lint** - ESLint code quality checks
4. **Test** - Run Jest tests with coverage
5. **Build** - Build TypeScript to JavaScript
6. **Build Docker** - Build Docker images
7. **Push** - Push to Docker registry (main branch)
8. **Deploy** - Deploy to Kubernetes (main branch)
9. **Health Check** - Verify deployment health

### Usage
```bash
# Trigger pipeline manually or via webhook
# Jenkins listens to GitHub push events

# View pipeline
# http://jenkins-server/job/medibook/
```

---

## Infrastructure as Code (Ansible)

### Install Dependencies on VPS
```bash
ansible-playbook -i inventory ansible/install-dependencies.yml
```

### Deploy Services
```bash
ansible-playbook -i inventory ansible/deploy-services.yml \
  -e "image_tag=latest" \
  -e "vault_jwt_secret=xxx" \
  -e "vault_postgres_password=xxx"
```

---

## Monitoring & Observability

### Prometheus
```bash
# Scrape configuration
cat prometheus.yml

# Access Prometheus
http://localhost:9090

# Query examples
rate(http_requests_total[5m])           # Request rate
histogram_quantile(0.99, http_request_duration_seconds_bucket)  # p99 latency
```

### Grafana
```bash
# Import dashboard
# http://localhost:3000 → Dashboards → Import → grafana-dashboard.json

# Metrics available
- Request rate per service
- Error rate
- Response times (p50, p99)
- Upstream errors
- Auth service metrics (login attempts, active tokens)
- Appointment service events
- Email sending metrics
- CPU and memory usage
- Database connections
```

### Logs
```bash
# Service logs
docker-compose logs -f auth-service
docker-compose logs -f appointment-service
docker-compose logs -f notification-service
docker-compose logs -f api-gateway

# Kubernetes logs
kubectl logs -f deployment/auth-service -n medibook
kubectl logs -f deployment/appointment-service -n medibook
```

---

## Database Schema

### Users Table (Auth Service)
```sql
CREATE TABLE users (
  id VARCHAR(255) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  firstName VARCHAR(255) NOT NULL,
  lastName VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL, -- 'patient' or 'doctor'
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW()
);
```

### Appointments Table (Appointment Service)
```sql
CREATE TABLE appointments (
  id VARCHAR(255) PRIMARY KEY,
  patientId VARCHAR(255) NOT NULL,
  doctorId VARCHAR(255) NOT NULL,
  slotId VARCHAR(255) NOT NULL,
  status VARCHAR(50) NOT NULL, -- 'pending', 'confirmed', 'cancelled', 'completed'
  notes TEXT,
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW()
);

CREATE TABLE time_slots (
  id VARCHAR(255) PRIMARY KEY,
  doctorId VARCHAR(255) NOT NULL,
  startTime TIMESTAMP NOT NULL,
  endTime TIMESTAMP NOT NULL,
  isAvailable BOOLEAN DEFAULT TRUE,
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW()
);
```

### Notifications Table (Notification Service)
```sql
CREATE TABLE notifications (
  id VARCHAR(255) PRIMARY KEY,
  userId VARCHAR(255) NOT NULL,
  type VARCHAR(100) NOT NULL, -- 'appointment_created', etc.
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  isRead BOOLEAN DEFAULT FALSE,
  relatedAppointmentId VARCHAR(255),
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW()
);
```

---

## Performance Considerations

- **Caching**: Redis caches auth tokens and appointment slots
- **Rate Limiting**: Express rate limiter on gateway and services
- **Horizontal Scaling**: Kubernetes HPA scales services based on CPU/memory
- **Connection Pooling**: Prisma manages database connections
- **Async Events**: Redis Pub/Sub for asynchronous notifications
- **Indexed Queries**: Database indexes on frequently queried fields
- **Compression**: gzip compression on API responses

---

## Security Best Practices

- ✅ JWT tokens with expiration
- ✅ Password hashing with bcryptjs (10 rounds)
- ✅ Redis token blacklist for logout
- ✅ Environment variables for secrets (never committed)
- ✅ Input validation with Zod
- ✅ CORS configuration
- ✅ Kubernetes Secrets for sensitive data
- ✅ HTTPS support (via reverse proxy/load balancer)
- ✅ Rate limiting on all endpoints
- ✅ Error handling without exposing internals

---

## Troubleshooting

### Services won't start
```bash
# Check Docker logs
docker-compose logs

# Ensure ports are free
lsof -i :8000 :8001 :8002 :8003

# Check database connection
docker-compose exec db psql -U postgres -d medibook_db -c "SELECT 1"
```

### Database migration issues
```bash
# Reset database
docker-compose down -v
docker-compose up -d db
docker-compose exec db createdb -U postgres medibook_db
pnpm -r prisma:migrate
```

### JWT token errors
```bash
# Ensure JWT_SECRET is set in all .env files
grep JWT_SECRET services/*/. env

# Tokens expire after 1h, use refresh endpoint
curl -X POST http://localhost:8000/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{"refreshToken": "..."}'
```

---

## Contributing

1. Create feature branch: `git checkout -b feature/feature-name`
2. Make changes and write tests
3. Run linting: `pnpm lint`
4. Run tests: `pnpm test`
5. Commit: `git commit -am 'Add feature'`
6. Push: `git push origin feature/feature-name`
7. Create pull request

---

## License

MIT License - see LICENSE file

---

## Support

For issues and questions:
- 📧 Email: support@medibook.com
- 🐛 Issues: GitHub Issues
- 📚 Docs: https://medibook.dev

---

## Changelog

### v1.0.0 (Initial Release)
- ✅ Microservices architecture with 4 services
- ✅ JWT authentication with token rotation
- ✅ Appointment management with time slots
- ✅ Email notifications via event-driven architecture
- ✅ Docker & Kubernetes deployment ready
- ✅ Jenkins CI/CD pipeline
- ✅ Ansible IaC playbooks
- ✅ Prometheus monitoring & Grafana dashboards
- ✅ 80%+ test coverage

---

**Built with ❤️ for the SEN3244 Software Architecture project**
