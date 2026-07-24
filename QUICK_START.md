# MediBook Quick Start Guide

## 30-Second Setup

```bash
# Clone the project
git clone https://github.com/your-org/medibook.git
cd medibook

# Start everything with Docker
docker-compose up -d

# Wait 30 seconds and check
curl http://localhost:8000/health

# View API docs
open http://localhost:8000/api-docs
```

---

## Key Ports

| Service | Port | Purpose |
|---------|------|---------|
| API Gateway | 8000 | Main entry point + Swagger UI |
| Auth Service | 8001 | User registration & login |
| Appointment Service | 8002 | Appointments & slots |
| Notification Service | 8003 | Email notifications |
| PostgreSQL | 5432 | Database |
| Redis | 6379 | Cache & Pub/Sub |
| Prometheus | 9090 | Metrics (optional) |

---

## Core Commands

```bash
# Development
pnpm install              # Install dependencies
pnpm dev                  # Start all services
pnpm test                 # Run tests
pnpm test:coverage        # Generate coverage
pnpm lint                 # Lint code

# Docker
docker-compose up -d      # Start all services
docker-compose logs -f    # View logs
docker-compose down       # Stop all services

# Database
pnpm -r prisma:migrate    # Run migrations
pnpm -r prisma:studio     # Open Prisma Studio

# Kubernetes
kubectl apply -f k8s/     # Deploy to K8s
kubectl get pods -n medibook  # Check pods
kubectl logs -f deployment/api-gateway -n medibook  # Logs
```

---

## API Examples

### 1. Register
```bash
curl -X POST http://localhost:8000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "Password123!",
    "firstName": "John",
    "lastName": "Doe",
    "role": "patient"
  }'
```

### 2. Login
```bash
TOKEN=$(curl -s -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "Password123!"
  }' | jq -r '.data.accessToken')

echo "Token: $TOKEN"
```

### 3. Use Token
```bash
curl -X GET http://localhost:8000/appointments \
  -H "Authorization: Bearer $TOKEN"
```

---

## File Structure (Essentials)

```
medibook/
├── services/
│   ├── auth-service/          # User authentication
│   ├── appointment-service/   # Appointment management
│   ├── notification-service/  # Email notifications
│   └── api-gateway/           # Main entry point
├── k8s/                       # Kubernetes manifests
├── docker-compose.yml         # Local development
├── Dockerfile                 # Container image
├── Jenkinsfile               # CI/CD pipeline
├── README.md                 # Full documentation
└── DEPLOYMENT.md             # Deployment guide
```

---

## Environment Setup

Each service needs a `.env` file. Copy from `.env.example`:

```bash
# For each service
cp services/auth-service/.env.example services/auth-service/.env
cp services/appointment-service/.env.example services/appointment-service/.env
cp services/notification-service/.env.example services/notification-service/.env
cp services/api-gateway/.env.example services/api-gateway/.env
```

**Key variables:**
- `DATABASE_URL`: PostgreSQL connection
- `JWT_SECRET`: Secret key for tokens
- `REDIS_URL`: Redis connection
- `SMTP_*`: Email configuration

---

## Testing

```bash
# All tests
pnpm test

# With coverage report
pnpm test:coverage

# Watch mode
cd services/auth-service && pnpm test --watch

# Specific test file
cd services/auth-service && pnpm test authService.test.ts
```

Expected coverage: **80%+** across all services

---

## Monitoring

### Health Checks
```bash
curl http://localhost:8000/health    # Gateway
curl http://localhost:8001/health    # Auth
curl http://localhost:8002/health    # Appointments
curl http://localhost:8003/health    # Notifications
```

### Metrics
```bash
curl http://localhost:8000/metrics   # Prometheus format
```

### Logs
```bash
docker-compose logs -f api-gateway
docker-compose logs -f auth-service
```

---

## Common Issues

### Port Already in Use
```bash
# Kill process on port
lsof -i :8000
kill -9 <PID>
```

### Database Connection Error
```bash
# Reset database
docker-compose down -v
docker-compose up -d db
sleep 10
docker-compose exec db createdb -U postgres medibook_db
pnpm -r prisma:migrate
```

### Dependencies Missing
```bash
# Reinstall
rm -rf node_modules
pnpm install --frozen-lockfile
```

---

## Architecture Summary

```
                    Browser/Client
                          |
                          v
                    API Gateway (8000)
                    Swagger UI: /api-docs
                          |
            ┌─────────────┼──────────┐
            v             v          v
        Auth Service  Appointment   Notification
        (JWT Tokens)  Service      Service
            |             |           |
            └─────────────┼───────────┘
                          v
            ┌─────────────────────────┐
            | PostgreSQL (Database)   |
            | Redis (Cache + Pub/Sub) |
            └─────────────────────────┘
```

---

## Deployment Paths

### 1. Local Development
```bash
docker-compose up -d
# Access: http://localhost:8000
```

### 2. Docker (Production)
```bash
docker build -t medibook/auth-service:latest .
docker push medibook/auth-service:latest
docker-compose -f docker-compose.prod.yml up -d
```

### 3. Kubernetes (Cloud)
```bash
kubectl apply -f k8s/
kubectl get svc -n medibook
```

### 4. Ansible (VPS)
```bash
ansible-playbook ansible/install-dependencies.yml
ansible-playbook ansible/deploy-services.yml
```

---

## Performance Notes

- **Caching**: Redis stores auth tokens and appointment slots
- **Database**: Indexed queries on userId, doctorId, status
- **Scaling**: HPA auto-scales API Gateway (3-10 replicas)
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **Response Time**: P99 latency ~500ms (network dependent)

---

## Security Essentials

1. **Secrets Management**
   ```bash
   # Never commit .env files
   # Use Kubernetes Secrets in production
   kubectl create secret generic medibook-secrets \
     --from-literal=JWT_SECRET=xxx \
     -n medibook
   ```

2. **JWT Tokens**
   - Access token: 1 hour expiry
   - Refresh token: 7 days expiry
   - Revocation: Redis blacklist on logout

3. **Password Hashing**
   - Algorithm: bcryptjs (10 rounds)
   - Never store plain text

4. **Input Validation**
   - All endpoints use Zod validation
   - Email format, password strength, UUID validation

---

## Learning Path

1. **Start Here**: `README.md` - Overview & architecture
2. **Setup**: `QUICK_START.md` - This file
3. **Deploy**: `DEPLOYMENT.md` - Detailed deployment guide
4. **Deep Dive**: Explore service code in `services/*/src/`
5. **Monitor**: Check `prometheus.yml` & `grafana-dashboard.json`

---

## Useful Links

- **Swagger UI**: http://localhost:8000/api-docs
- **Prometheus**: http://localhost:9090
- **Prisma Studio**: `pnpm -r prisma:studio`
- **GitHub**: https://github.com/your-org/medibook

---

## Support

- 📖 Full docs: See `README.md`
- 🐛 Issues: GitHub Issues
- 📧 Email: support@medibook.com

---

**Ready to build? Start with:** `docker-compose up -d`
