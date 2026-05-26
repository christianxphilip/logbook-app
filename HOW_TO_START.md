# How to Start the Logbook Application

## ⚠️ IMPORTANT: Don't Access API Endpoints Directly!

**WRONG:** ❌ `http://localhost:5173/api/auth/register`  
**CORRECT:** ✅ `http://localhost:5173` (Login Page)

The API endpoints are for the application to use internally, not for direct browser access.

---

## 🚀 Starting the Application

### Option 1: Automatic Start (Easiest)

```bash
cd /Users/cpolidan/Documents/espro/logbook-app
./start.sh
```

Wait for all services to start, then go to **http://localhost:5173**

### Option 2: Manual Start

Open **3 separate terminal windows**:

#### Terminal 1 - Start MongoDB
```bash
cd /Users/cpolidan/Documents/espro/logbook-app
docker-compose up -d
```

Wait 5 seconds, then verify:
```bash
docker ps
```
You should see a container named `logbook-mongodb`

#### Terminal 2 - Start Backend
```bash
cd /Users/cpolidan/Documents/espro/logbook-app/backend
npm run dev
```

**Wait for these messages:**
```
MongoDB Connected: localhost
Server is running on port 5000
```

**Keep this terminal open!** The backend must keep running.

#### Terminal 3 - Start Frontend
```bash
cd /Users/cpolidan/Documents/espro/logbook-app/frontend
npm run dev
```

**Wait for this message:**
```
VITE v5.0.11  ready in XXX ms

➜  Local:   http://localhost:5173/
```

**Keep this terminal open!** The frontend must keep running.

---

## 🌐 Access the Application

1. Open your web browser
2. Go to: **http://localhost:5173**
3. You should see the **Login Page**

---

## 📝 First Time Setup

### Step 1: Register an Account
1. You'll see the login page
2. Click **"Don't have an account? Sign up"**
3. Enter:
   - Username: (minimum 3 characters, e.g., "admin")
   - Password: (minimum 6 characters, e.g., "admin123")
4. Click **"Sign Up"**
5. You'll be automatically logged in!

### Step 2: Create Your First Log Entry
1. Click **"New Entry"** in the navigation bar
2. Fill in the form:
   - Date: Today (pre-filled)
   - Opening Cash: 1000
   - Opening Petty: 500
   - Opening Change Fund: 200
   - Closing Staff: 100
   - ON POS: Cash=3000, GCash=500, Grab=300
   - ON HAND: Cash=2900, GCash=500, Grab=300
   - Closing Petty: 450
   - Closing Change Fund: 200
3. Click **"Add Expense"** (optional):
   - Name: Office Supplies
   - Amount: 150
   - Deducted From: Cash Register
4. Watch the calculations update in real-time!
5. Click **"Save Log Entry"**

### Step 3: Explore
- Click **"Dashboard"** to see statistics
- Click **"History"** to view all entries
- Try the date filters and CSV export

---

## ❌ Common Mistakes

### Mistake 1: Accessing API Directly
**Wrong:** Opening `http://localhost:5173/api/auth/register` in browser  
**Why:** This is a POST endpoint, browser uses GET  
**Fix:** Use the Login page at `http://localhost:5173`

### Mistake 2: Backend Not Running
**Symptom:** "Network Error" or "Cannot connect"  
**Fix:** Make sure Terminal 2 shows "Server is running on port 5000"

### Mistake 3: MongoDB Not Running
**Symptom:** Backend shows "MongoDB connection error"  
**Fix:** 
```bash
docker-compose down
docker-compose up -d
# Wait 10 seconds, then restart backend
```

### Mistake 4: Wrong Port
**Wrong:** `http://localhost:5000`  
**Correct:** `http://localhost:5173`

---

## ✅ Verification Checklist

Before using the app, verify:

- [ ] MongoDB is running (check `docker ps`)
- [ ] Backend terminal shows: "Server is running on port 5000"
- [ ] Backend terminal shows: "MongoDB Connected"
- [ ] Frontend terminal shows: "Local: http://localhost:5173/"
- [ ] Browser opens: `http://localhost:5173`
- [ ] You see the Login/Register page

---

## 🔧 Troubleshooting

### Problem: "Forbidden" error
**Cause:** Trying to access API endpoint directly  
**Solution:** Go to `http://localhost:5173` (not /api/...)

### Problem: "Cannot GET /api/auth/register"
**Cause:** This is a POST endpoint, not GET  
**Solution:** Use the registration form on the Login page

### Problem: Backend won't start - "Port 5000 in use"
**Solution:**
```bash
lsof -ti:5000 | xargs kill -9
# Then restart backend
cd backend && npm run dev
```

### Problem: Frontend won't start - "Port 5173 in use"
**Solution:**
```bash
lsof -ti:5173 | xargs kill -9
# Then restart frontend
cd frontend && npm run dev
```

### Problem: MongoDB won't connect
**Solution:**
```bash
# Stop and restart MongoDB
docker-compose down
docker-compose up -d

# Check if it's running
docker ps

# Check logs
docker-compose logs mongodb
```

### Problem: "Module not found" errors
**Solution:**
```bash
# Reinstall backend dependencies
cd backend
rm -rf node_modules package-lock.json
npm install

# Reinstall frontend dependencies
cd ../frontend
rm -rf node_modules package-lock.json
npm install
```

---

## 📊 What You Should See

### 1. Backend Terminal (Terminal 2)
```
MongoDB Connected: localhost
Server is running on port 5000
```

### 2. Frontend Terminal (Terminal 3)
```
VITE v5.0.11  ready in 342 ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
➜  press h + enter to show help
```

### 3. Browser at http://localhost:5173
- Beautiful login page with blue gradient background
- "Logbook App" title
- Username and password fields
- "Sign In" button
- Link to sign up

---

## 🎯 Quick Test

After starting everything, test the app:

1. **Go to:** `http://localhost:5173`
2. **Register:** Create account (username: test, password: test123)
3. **Navigate:** You should see Dashboard with "Welcome, test"
4. **Create Entry:** Click "New Entry" and fill the form
5. **View History:** Click "History" to see your entry
6. **Check Dashboard:** Click "Dashboard" to see statistics

If all these work, your app is running perfectly! ✅

---

## 💡 Pro Tip

Bookmark this URL: **http://localhost:5173**

Every time you want to use the app:
1. Start the services (./start.sh or manually)
2. Open the bookmark
3. Login and use the app!

---

## 📚 Need More Help?

- Read **QUICKSTART.md** for detailed setup
- Read **SETUP_GUIDE.md** for troubleshooting
- Read **TESTING.md** for testing procedures
- Read **README.md** for full documentation

