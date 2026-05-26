# Logbook App - Setup Guide

## Prerequisites

Before you begin, ensure you have the following installed:

1. **Node.js** (v18 or higher)
   - Download from: https://nodejs.org/
   - Verify installation: `node --version`

2. **MongoDB**
   - Option A: Install locally from: https://www.mongodb.com/try/download/community
   - Option B: Use Docker (recommended for Mac): `docker-compose up -d`

3. **Git** (optional, for version control)

## Quick Start

### Option 1: Using the Start Script (Recommended)

```bash
# Make the script executable
chmod +x start.sh

# Run the start script
./start.sh
```

This will automatically:
- Start MongoDB (using Docker)
- Install dependencies for backend and frontend
- Create environment files
- Start both servers

### Option 2: Manual Setup

#### Step 1: Start MongoDB

Using Docker:
```bash
docker-compose up -d
```

Or start your local MongoDB installation.

#### Step 2: Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Create .env file (if not exists)
cp .env.example .env

# Edit .env and update values if needed
# PORT=5000
# MONGODB_URI=mongodb://localhost:27017/logbook
# JWT_SECRET=your-secret-key
# NODE_ENV=development

# Start backend server
npm run dev
```

Backend will run on: http://localhost:5000

#### Step 3: Setup Frontend

Open a new terminal:

```bash
cd frontend

# Install dependencies
npm install

# Start frontend development server
npm run dev
```

Frontend will run on: http://localhost:5173

## First Time Usage

1. Open your browser and go to http://localhost:5173
2. You'll see the login page
3. Click "Don't have an account? Sign up"
4. Create your account with:
   - Username (minimum 3 characters)
   - Password (minimum 6 characters)
5. After registration, you'll be automatically logged in
6. Start creating log entries!

## Application Structure

```
logbook-app/
├── backend/              # Node.js/Express API
│   ├── src/
│   │   ├── config/      # Database configuration
│   │   ├── models/      # MongoDB schemas
│   │   ├── routes/      # API endpoints
│   │   ├── middleware/  # Auth and error handling
│   │   ├── services/    # Business logic
│   │   └── server.js    # Entry point
│   └── package.json
│
├── frontend/            # React application
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Page components
│   │   ├── services/    # API calls
│   │   ├── context/     # Auth context
│   │   └── utils/       # Helper functions
│   └── package.json
│
└── docker-compose.yml   # MongoDB container
```

## Testing the Application

### 1. Test Authentication
- Register a new user
- Logout and login again
- Try accessing protected routes without login (should redirect)

### 2. Test Log Entry Creation
- Navigate to "New Entry"
- Fill in all fields:
  - Date
  - Opening balances (Cash, Petty, Change Fund)
  - Closing amounts (ON POS and ON HAND)
  - Add expenses with different categories
- Verify real-time calculations update
- Save the entry

### 3. Test Calculations
Expected formulas:
- ON POS Gross = Cash + GCash + Grab
- ON POS Net = ON POS Gross - Opening Cash
- ON HAND Gross = Cash + GCash + Grab
- ON HAND Net = ON HAND Gross - Opening Cash
- Discrepancy = ON POS Net - ON HAND Net - Total Expenses (Cash Register)
- Remittance Cash = ON HAND Cash - Opening Cash
- Remittance GCash = ON HAND GCash

### 4. Test Log History
- View all log entries in the history page
- Use date filters to filter entries
- Export logs to CSV
- Edit an existing entry
- Delete an entry
- View detailed log information

### 5. Test Dashboard
- Check statistics cards
- View discrepancy trend chart
- Review recent logs table
- Verify all calculations are correct

## Troubleshooting

### MongoDB Connection Issues

**Problem:** "Error: connect ECONNREFUSED"

**Solution:**
```bash
# Check if MongoDB is running
docker ps

# If not running, start it
docker-compose up -d

# Check MongoDB logs
docker-compose logs mongodb
```

### Port Already in Use

**Problem:** "Error: listen EADDRINUSE: address already in use :::5000"

**Solution:**
```bash
# Find process using the port
lsof -ti:5000

# Kill the process (replace PID with actual process ID)
kill -9 PID

# Or change the port in backend/.env
PORT=5001
```

### Frontend Build Errors

**Problem:** Module not found errors

**Solution:**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### Authentication Issues

**Problem:** Token expired or invalid

**Solution:**
- Clear browser localStorage
- Logout and login again
- Check if JWT_SECRET is set in backend/.env

## Environment Variables

### Backend (.env)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/logbook
JWT_SECRET=your-secret-key-change-this-in-production
NODE_ENV=development
```

### Frontend
Frontend uses Vite's proxy configuration. No environment variables needed for local development.

## Production Deployment

For production deployment:

1. **Backend:**
   - Set `NODE_ENV=production`
   - Use a strong `JWT_SECRET`
   - Use MongoDB Atlas or hosted MongoDB
   - Add proper CORS configuration
   - Use process manager (PM2)

2. **Frontend:**
   - Build: `npm run build`
   - Serve the `dist` folder
   - Update API URL in production

3. **Security:**
   - Enable HTTPS
   - Set secure cookie flags
   - Implement rate limiting
   - Add input sanitization
   - Regular security updates

## Support

For issues or questions:
1. Check this guide first
2. Review error messages in terminal
3. Check browser console for frontend errors
4. Verify MongoDB is running
5. Ensure all dependencies are installed

## Development Tips

- Backend runs with nodemon (auto-restart on changes)
- Frontend has hot-reload enabled
- MongoDB data persists in Docker volume
- Use browser DevTools for debugging
- Check Network tab for API responses

