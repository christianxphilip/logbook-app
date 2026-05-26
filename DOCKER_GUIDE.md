# Docker Guide - Logbook Application

## 🐳 Running Everything with Docker

The entire application (MongoDB, Backend, Frontend) now runs in Docker containers!

---

## 🚀 Quick Start

### One Command to Rule Them All:

```bash
cd /Users/cpolidan/Documents/espro/logbook-app
./start.sh
```

That's it! The script will:
1. Stop any existing containers
2. Build all Docker images
3. Start MongoDB, Backend, and Frontend
4. Show you the status

Then open: **http://localhost:5173**

---

## 📋 Manual Docker Commands

### Start All Services
```bash
docker-compose up -d
```

### Start with Build (if you changed code)
```bash
docker-compose up --build -d
```

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mongodb
```

### Stop All Services
```bash
docker-compose down
```

### Stop and Remove Volumes (fresh start)
```bash
docker-compose down -v
```

### Restart Services
```bash
# Restart all
docker-compose restart

# Restart specific service
docker-compose restart backend
docker-compose restart frontend
```

### Check Status
```bash
docker-compose ps
```

---

## 🔧 Service Details

### MongoDB
- **Port**: 27017
- **Container**: logbook-mongodb
- **Data**: Persisted in Docker volume `mongodb_data`

### Backend (Node.js API)
- **Port**: 9000 (changed from 5000)
- **Container**: logbook-backend
- **Hot Reload**: Enabled (changes reflect automatically)
- **API**: http://localhost:9000/api

### Frontend (React + Vite)
- **Port**: 5173
- **Container**: logbook-frontend
- **Hot Reload**: Enabled (changes reflect automatically)
- **URL**: http://localhost:5173

---

## 🛠️ Development Workflow

### 1. Start the Application
```bash
./start.sh
```

### 2. Make Code Changes
Edit files in `backend/` or `frontend/` directories. Changes will automatically reload!

### 3. View Logs
```bash
docker-compose logs -f backend
# or
docker-compose logs -f frontend
```

### 4. Restart if Needed
```bash
docker-compose restart backend
```

### 5. Stop When Done
```bash
docker-compose down
```

---

## 📦 What's Dockerized?

### Backend (`backend/Dockerfile`)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 9000
CMD ["npm", "run", "dev"]
```

### Frontend (`frontend/Dockerfile`)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
```

### Docker Compose (`docker-compose.yml`)
- **3 services**: MongoDB, Backend, Frontend
- **1 network**: logbook-network (for inter-service communication)
- **1 volume**: mongodb_data (persistent database)
- **Health checks**: Ensures MongoDB is ready before starting backend
- **Auto-restart**: Services restart automatically if they crash

---

## 🔍 Accessing Services

### Frontend (Your Browser)
```
http://localhost:5173
```

### Backend API (Direct API calls)
```
http://localhost:9000/api/health
```

### MongoDB (Database client)
```
mongodb://localhost:27017/logbook
```

---

## 🐛 Troubleshooting

### Problem: Containers won't start

**Check logs:**
```bash
docker-compose logs
```

**Check specific service:**
```bash
docker-compose logs backend
```

### Problem: Port already in use

**Stop containers:**
```bash
docker-compose down
```

**Check what's using the port:**
```bash
lsof -ti:9000  # Backend
lsof -ti:5173  # Frontend
lsof -ti:27017 # MongoDB
```

**Kill the process:**
```bash
lsof -ti:9000 | xargs kill -9
```

### Problem: Changes not reflecting

**Rebuild containers:**
```bash
docker-compose up --build -d
```

**Or restart:**
```bash
docker-compose restart
```

### Problem: Database data issue

**Reset database (WARNING: deletes all data):**
```bash
docker-compose down -v
docker-compose up -d
```

### Problem: "Module not found" error

**Rebuild with no cache:**
```bash
docker-compose build --no-cache
docker-compose up -d
```

### Problem: Container keeps restarting

**Check logs:**
```bash
docker-compose logs -f backend
```

**Common issues:**
- Missing environment variables
- MongoDB not ready (healthcheck should handle this)
- Port conflicts
- Syntax errors in code

---

## 🔐 Environment Variables

Environment variables are set in `docker-compose.yml`:

```yaml
backend:
  environment:
    - PORT=9000
    - MONGODB_URI=mongodb://mongodb:27017/logbook
    - JWT_SECRET=your-super-secret-jwt-key-change-in-production
    - NODE_ENV=development
```

**Important Notes:**
- `mongodb://mongodb:27017` - "mongodb" is the service name in Docker network
- Port is 9000 (not 5000)
- JWT_SECRET should be changed in production

---

## 📊 Container Status

### Check Running Containers
```bash
docker-compose ps
```

**Expected output:**
```
NAME                  STATUS    PORTS
logbook-mongodb       Up        0.0.0.0:27017->27017/tcp
logbook-backend       Up        0.0.0.0:9000->9000/tcp
logbook-frontend      Up        0.0.0.0:5173->5173/tcp
```

### Check Resource Usage
```bash
docker stats
```

### Check Networks
```bash
docker network ls
```

### Inspect Service
```bash
docker-compose exec backend sh
docker-compose exec frontend sh
docker-compose exec mongodb mongosh
```

---

## 🧹 Cleanup Commands

### Remove Stopped Containers
```bash
docker-compose rm
```

### Remove All (containers, networks, volumes)
```bash
docker-compose down -v --remove-orphans
```

### Remove Images
```bash
docker rmi logbook-backend logbook-frontend
```

### Full Cleanup (nuclear option)
```bash
docker-compose down -v --remove-orphans
docker system prune -a
```

---

## 🚦 Testing in Docker

### Run Backend Tests (if you add them)
```bash
docker-compose exec backend npm test
```

### Run Frontend Tests (if you add them)
```bash
docker-compose exec frontend npm test
```

### Access Backend Shell
```bash
docker-compose exec backend sh
```

### Access MongoDB Shell
```bash
docker-compose exec mongodb mongosh logbook
```

---

## 📈 Performance Tips

### Optimize Build Time
1. Use `.dockerignore` to exclude unnecessary files
2. Order Dockerfile commands from least to most frequently changing
3. Use Docker layer caching

### Hot Reload Performance
- Volume mounts enable live code reload
- No need to rebuild containers for code changes
- Only rebuild when dependencies change

### Production Build
For production, create separate Dockerfiles:
- Frontend: Build static files, serve with nginx
- Backend: Use production mode, PM2 process manager
- MongoDB: Use hosted service (MongoDB Atlas)

---

## 🔄 Update Workflow

### When You Change Code
**No action needed!** Changes are automatically detected.

### When You Add npm Packages

**Backend:**
```bash
docker-compose exec backend npm install package-name
# or
docker-compose restart backend
```

**Frontend:**
```bash
docker-compose exec frontend npm install package-name
# or
docker-compose restart frontend
```

### When You Change Dockerfile or docker-compose.yml
```bash
docker-compose up --build -d
```

---

## 📝 Important Notes

1. **Port Change**: Backend now runs on port 9000 (not 5000)
2. **Hot Reload**: Code changes reflect automatically (no rebuild needed)
3. **Data Persistence**: MongoDB data persists in Docker volume
4. **Network**: Services communicate via Docker network (logbook-network)
5. **Health Checks**: MongoDB health check ensures it's ready before backend starts
6. **Auto Restart**: Services restart automatically if they crash

---

## 🎯 Common Tasks

### First Time Setup
```bash
./start.sh
# Open http://localhost:5173
# Register your account
# Start using the app!
```

### Daily Development
```bash
# Start
docker-compose up -d

# Check logs while coding
docker-compose logs -f

# Stop when done
docker-compose down
```

### Fresh Start (Reset Everything)
```bash
docker-compose down -v
./start.sh
```

### View All Logs in Real-Time
```bash
docker-compose logs -f
```

### Stop One Service
```bash
docker-compose stop backend
docker-compose start backend
```

---

## ✅ Advantages of Docker Setup

1. ✅ **One Command**: Start everything with `./start.sh`
2. ✅ **No Local Setup**: Don't need Node.js or MongoDB installed locally
3. ✅ **Consistent Environment**: Works the same on any machine
4. ✅ **Easy Cleanup**: Remove everything with `docker-compose down -v`
5. ✅ **Hot Reload**: Code changes reflect immediately
6. ✅ **Isolated**: Doesn't conflict with other projects
7. ✅ **Production-Ready**: Easy to deploy to production

---

## 🚀 Next Steps

1. **Start the app**: `./start.sh`
2. **Open browser**: http://localhost:5173
3. **Register account**: Create your first user
4. **Start logging**: Add your first log entry
5. **Develop**: Edit code, see changes instantly!

---

**That's it! Everything runs in Docker now. No more manual server management!** 🎉

