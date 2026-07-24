# MediBook Deployment Guide

## Quick Start Summary

A complete production-ready microservices backend for MediBook has been built with 4 independent services, comprehensive testing, monitoring, and infrastructure automation.

---

## What's Been Built

### 1. Microservices Architecture (4 Services)

#### Auth Service (Port 8001)
- JWT authentication with refresh token rotation
- Password hashing with bcryptjs (10 rounds)
- Redis token blacklist for logout
- Rate limiting on auth endpoints
- Prometheus metrics for auth events

#### Appointment Service (Port 8002)
- CRUD operations for appointments
- Time slot management for doctors
- Filtering by patient, doctor, status, date
- Redis Pub/Sub events for appointment changes
- Real-time event publishing

#### Notification Service (Port 8003)
- Listens to appointment events via Redis Pub/Sub
- Email notifications with Nodemailer
- Notification history storage
- Mark notifications as read
- Event-driven architecture

#### API Gateway (Port 8000)
- HTTP proxy routing to all services
- JWT validation on protected routes
- Swagger/OpenAPI documentation at /api-docs
- Rate limiting and CORS support
- Prometheus metrics aggregation

### 2. Shared Package
- TypeScript type definitions (User, Appointment, Notification, etc.)
- Zod validation schemas for all endpoints
- Express middleware (JWT verification, error handling, role authorization)
- Reusable response wrappers (sendSuccess, sendError)

### 3. Database Schema
- PostgreSQL 15 with Prisma ORM
- Users table (auth service)
- Appointments & TimeSlots tables (appointment service)
- Notifications table (notification service)
- Indexed queries for optimal performance

### 4. Testing
- Jest unit tests with mocked dependencies
- Supertest integration tests for API routes
- 80%+ code coverage threshold
- Test coverage script: `pnpm test:coverage`

### 5. Containerization
- Multi-stage Dockerfile for optimized images
- docker-compose.yml with PostgreSQL, Redis, and all 4 services
- Health checks on all containers
- Docker networks for inter-service communication

### 6. Kubernetes Deployment
- Namespace isolation (medibook namespace)
- ConfigMap for environment configuration
- Secrets for sensitive data (JWT keys, DB passwords)
- StatefulSet for PostgreSQL (persistence)
- Deployments for Redis and all services (replicas: 2-3)
- HorizontalPodAutoscaler for API Gateway (min: 3, max: 10)
- LoadBalancer service for external access

### 7. CI/CD Pipeline (Jenkins)
- Checkout, Install, Lint, Test, Build stages
- Docker image build and push
- Kubernetes deployment automation
- Health check verification
- Triggered on main branch push

### 8. Infrastructure as Code (Ansible)
- install-dependencies.yml: Docker, Node.js, PostgreSQL, PostgreSQL Node Exporter
- deploy-services.yml: Clone repo, build images, docker-compose up, verify health
- Kernel tuning and security configuration
- Log rotation setup
- Database backup cron job

### 9. Monitoring & Observability
- Prometheus metrics on every service (/metrics endpoint)
- Metrics tracked: request rate, duration, errors, custom metrics
- Grafana dashboard JSON with 12 panels
- Winston structured JSON logging
- Health check endpoints on all services

### 10. Documentation
- 700+ line comprehensive README
- API endpoint documentation
- Architecture diagrams (ASCII)
- Environment variable reference
- Troubleshooting guide
- Database schema documentation

---

## File Structure

```
medibook/
├── packages/
│   └── shared/                      # Shared types & middleware
│       ├── src/
│       │   ├── types.ts
│       │   ├── schemas.ts
│       │   └── middleware.ts
│       └── package.json
│
├── services/
│   ├── auth-service/                # Port 8001
│   │   ├── src/services/authService.ts
│   │   ├── src/routes/authRoutes.ts
│   │   ├── src/__tests__/           # Unit & integration tests
│   │   ├── prisma/schema.prisma
│   │   └── .env.example
│   │
│   ├── appointment-service/         # Port 8002
│   │   ├── src/services/appointmentService.ts
│   │   ├── src/utils/messageBroker.ts  # Redis Pub/Sub
│   │   ├── prisma/schema.prisma
│   │   └── .env.example
│   │
│   ├── notification-service/        # Port 8003
│   │   ├── src/utils/emailService.ts
│   │   ├── src/utils/eventListener.ts
│   │   ├── prisma/schema.prisma
│   │   └── .env.example
│   │
│   └── api-gateway/                 # Port 8000
│       ├── src/config/swagger.ts
│       └── .env.example
│
├── k8s/                             # Kubernetes manifests
│   ├── namespace.yaml
│   ├── secrets.yaml
│   ├── configmap.yaml
│   ├── postgres-statefulset.yaml
│   ├── redis-deployment.yaml
│   ├── auth-service-deployment.yaml
│   ├── appointment-service-deployment.yaml
│   ├── notification-service-deployment.yaml
│   └── api-gateway-deployment.yaml
│
├── ansible/
│   ├── install-dependencies.yml
│   └── deploy-services.yml
│
├── Dockerfile                       # Multi-stage build
├── docker-compose.yml               # Local development
├── Jenkinsfile                      # CI/CD pipeline
├── prometheus.yml                   # Prometheus scrape config
├── grafana-dashboard.json           # Grafana dashboard
├── package.json                     # Root workspace
└── README.md                        # Documentation
```

---

## Getting Started

### Option 1: Docker Compose (Local Development)

```bash
# Clone and setup
git clone https://github.com/your-org/medibook.git
cd medibook

# Start all services
docker-compose up -d

# Verify services
docker-compose ps

# Access API
curl http://localhost:8000/health
open http://localhost:8000/api-docs
```

### Option 2: Node.js Local (Development)

```bash
# Install
pnpm install

# Setup env files
cp services/auth-service/.env.example services/auth-service/.env
# (repeat for all services)

# Run migrations
pnpm -r prisma:migrate

# Start services
pnpm dev
# (run each service in separate terminal)
```

### Option 3: Kubernetes (Production)

```bash
# Prerequisites
kubectl create namespace medibook

# Deploy
kubectl apply -f k8s/

# Verify
kubectl get pods -n medibook
kubectl port-forward svc/api-gateway 8000:8000 -n medibook

# Access
open http://localhost:8000/api-docs
```

---

## API Usage Examples

### Register User
```bash
curl -X POST http://localhost:8000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "patient@example.com",
    "password": "SecurePass123!",
    "firstName": "John",
    "lastName": "Doe",
    "role": "patient"
  }'
```

### Login
```bash
curl -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "patient@example.com",
    "password": "SecurePass123!"
  }'
# Returns: { accessToken, refreshToken, user }
```

### Create Appointment
```bash
curl -X POST http://localhost:8000/appointments \
  -H "Authorization: Bearer <accessToken>" \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "...",
    "doctorId": "...",
    "slotId": "...",
    "notes": "Annual checkup"
  }'
```

### Get Notifications
```bash
curl -X GET http://localhost:8000/notifications/user-123 \
  -H "Authorization: Bearer <accessToken>"
```

---

## Testing

```bash
# All tests
pnpm test

# With coverage
pnpm test:coverage

# Specific service
cd services/auth-service && pnpm test

# Watch mode
cd services/auth-service && pnpm test --watch
```

---

## Monitoring

### Prometheus
```bash
# Local (via docker-compose)
open http://localhost:9090

# Example queries
- rate(http_requests_total[5m])
- histogram_quantile(0.99, http_request_duration_seconds_bucket)
```

### Grafana
```bash
# Import dashboard
# 1. http://localhost:3000
# 2. Dashboards → Import
# 3. Upload grafana-dashboard.json
```

### Logs
```bash
# Docker
docker-compose logs -f api-gateway

# Kubernetes
kubectl logs -f deployment/api-gateway -n medibook
```

---

## Environment Variables

### Auth Service (.env)
```
DATABASE_URL=postgresql://postgres:postgres@db:5432/medibook_db
JWT_SECRET=your-super-secret-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key
REDIS_URL=redis://redis:6379
```

### All Services
```
NODE_ENV=production
PORT=8001-8003 (varies)
LOG_LEVEL=info
CORS_ORIGIN=https://yourdomain.com
```

### Kubernetes Secrets
```bash
kubectl create secret generic medibook-secrets \
  --from-literal=JWT_SECRET=xxx \
  --from-literal=JWT_REFRESH_SECRET=xxx \
  -n medibook
```

---

## Scaling & Performance

### Horizontal Scaling (Kubernetes)
```bash
# Manual scaling
kubectl scale deployment api-gateway --replicas=5 -n medibook

# Auto-scaling via HPA
kubectl get hpa -n medibook
kubectl describe hpa api-gateway -n medibook
```

### Performance Features
- Connection pooling (Prisma)
- Redis caching for tokens & slots
- Database query indexing
- HTTP/2 support
- Gzip compression
- Rate limiting (15-minute windows)

---

## Security Checklist

- [x] JWT authentication with expiration
- [x] Password hashing (bcryptjs, 10 rounds)
- [x] Token blacklist on logout (Redis)
- [x] Environment variables for secrets
- [x] Input validation (Zod)
- [x] CORS configuration
- [x] Rate limiting
- [x] Error messages don't expose internals
- [x] Kubernetes Secrets for sensitive data
- [x] HTTPS support (via reverse proxy/LoadBalancer)

---

## Troubleshooting

### Services won't connect
```bash
# Check Docker network
docker network inspect medibook_medibook-network

# Verify DNS resolution in containers
docker-compose exec auth-service ping postgres
```

### Database errors
```bash
# Reset database
docker-compose down -v
docker-compose up -d db postgres

# Check connection
docker-compose exec db psql -U postgres -d medibook_db
```

### JWT issues
```bash
# Verify secret is set
grep JWT_SECRET services/*/.env

# Refresh expired token
curl -X POST http://localhost:8000/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{"refreshToken": "..."}'
```

---

## Next Steps

1. **Customize Environment**
   - Update JWT secrets in production
   - Configure email SMTP credentials
   - Set database passwords

2. **Deploy to Cloud**
   - Push Docker images to registry
   - Deploy to Kubernetes cluster
   - Configure DNS & SSL

3. **Set Up Monitoring**
   - Install Prometheus & Grafana
   - Configure alerting rules
   - Set up log aggregation

4. **CI/CD Configuration**
   - Connect Jenkins to GitHub
   - Configure webhooks
   - Set up Docker registry credentials

5. **Infrastructure**
   - Run Ansible playbooks on VPS
   - Configure load balancers
   - Set up backup strategy

---

## Support & Contributing

See README.md for full documentation, API details, and architecture diagrams.

For questions or issues, refer to the Troubleshooting section in README.md or contact the development team.

---

**MediBook Backend - Production Ready Microservices**
