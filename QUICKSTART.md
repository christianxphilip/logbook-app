# Quick Start Guide - Logbook App

## 5-Minute Setup

### Step 1: Start MongoDB (30 seconds)

```bash
cd /Users/cpolidan/Documents/espro/logbook-app
docker-compose up -d
```

### Step 2: Start Backend (1 minute)

Open a terminal:

```bash
cd /Users/cpolidan/Documents/espro/logbook-app/backend
npm run dev
```

Keep this terminal open. You should see:
```
MongoDB Connected: localhost
Server is running on port 5000
```

### Step 3: Start Frontend (1 minute)

Open a NEW terminal:

```bash
cd /Users/cpolidan/Documents/espro/logbook-app/frontend
npm run dev
```

Keep this terminal open. You should see:
```
  VITE v5.0.11  ready in XXX ms

  ➜  Local:   http://localhost:5173/
```

### Step 4: Open the App (30 seconds)

1. Open your browser
2. Go to: **http://localhost:5173**
3. You'll see the login page

### Step 5: Create Your Account (1 minute)

1. Click **"Don't have an account? Sign up"**
2. Enter a username (min 3 characters)
3. Enter a password (min 6 characters)
4. Click **"Sign Up"**
5. You're now logged in!

### Step 6: Create Your First Log Entry (1 minute)

1. Click **"New Entry"** in the navbar
2. Fill in the form with sample data:
   - **Date:** Today (pre-filled)
   - **Opening Cash:** 1000
   - **Opening Petty:** 500
   - **Opening Change Fund:** 200
   - **Closing Staff:** 100
   - **ON POS:**
     - Cash: 3000
     - GCash: 500
     - Grab: 300
   - **ON HAND:**
     - Cash: 2900
     - GCash: 500
     - Grab: 300
   - **Closing Petty:** 450
   - **Closing Change Fund:** 200
3. Click **"Add Expense"** (optional):
   - Name: Office Supplies
   - Amount: 150
   - Deducted From: Cash Register
4. Watch the **Calculated Results** update in real-time!
5. Click **"Save Log Entry"**

### Done! 🎉

You now have:
- ✅ A running Logbook application
- ✅ Your first user account
- ✅ Your first log entry with automatic calculations

## What to Do Next

### View Your Dashboard
- Click **"Dashboard"** to see statistics and charts
- View your total discrepancies, expenses, and trends

### View History
- Click **"History"** to see all your log entries
- Filter by date range
- Export to CSV
- Edit or delete entries

### Create More Entries
- Click **"New Entry"** anytime
- The form calculates everything automatically:
  - POS vs ON HAND comparison
  - Discrepancy tracking
  - Remittance amounts
  - Expense totals

## Stopping the Application

When you're done:

1. Stop the frontend (Terminal 2): Press `Ctrl + C`
2. Stop the backend (Terminal 1): Press `Ctrl + C`
3. Stop MongoDB:
   ```bash
   docker-compose down
   ```

## Restarting Later

Next time you want to use the app:

1. Start MongoDB: `docker-compose up -d`
2. Start backend: `cd backend && npm run dev`
3. Start frontend: `cd frontend && npm run dev`
4. Open http://localhost:5173

Or use the automated script:
```bash
./start.sh
```

## Troubleshooting

**Problem:** Can't access http://localhost:5173

**Fix:** Check that both servers are running in their terminals

**Problem:** "MongoDB connection error"

**Fix:** 
```bash
docker-compose down
docker-compose up -d
# Wait 10 seconds, then restart backend
```

**Problem:** Port 5000 already in use

**Fix:** Change port in `backend/.env`:
```
PORT=5001
```

**Problem:** "Cannot find module"

**Fix:**
```bash
# In backend directory
rm -rf node_modules package-lock.json
npm install

# In frontend directory
rm -rf node_modules package-lock.json
npm install
```

## Need More Help?

- Read **SETUP_GUIDE.md** for detailed instructions
- Read **TESTING.md** for comprehensive testing guide
- Check **README.md** for API documentation

## Key Features

✨ **Automatic Calculations:**
- ON POS Gross & Net
- ON HAND Gross & Net
- Discrepancy between POS and HAND
- Cash & GCash remittance amounts

📊 **Dashboard:**
- Statistics overview
- Trend charts
- Recent logs summary

📝 **Log Management:**
- Create, edit, delete entries
- Date-based filtering
- CSV export

🔐 **Secure:**
- User authentication
- JWT tokens
- Protected routes

📱 **Responsive:**
- Works on desktop, tablet, and mobile
- Modern, clean UI with Tailwind CSS

## Sample Test Data

Use this for testing:

**Scenario 1: Normal Day**
- Opening Cash: 1000
- ON POS: Cash=3000, GCash=500, Grab=300 (Total: 3800)
- ON HAND: Cash=2900, GCash=500, Grab=300 (Total: 3700)
- Expenses: Office Supplies=150 (Cash Register)
- Expected Discrepancy: -50 (shortage)

**Scenario 2: Good Day**
- Opening Cash: 2000
- ON POS: Cash=8000, GCash=2500, Grab=800 (Total: 11300)
- ON HAND: Cash=8100, GCash=2500, Grab=800 (Total: 11400)
- Expenses: None
- Expected Discrepancy: +100 (surplus)

**Scenario 3: With Multiple Expenses**
- Opening Cash: 5000
- ON POS: Cash=12000, GCash=3000, Grab=1500 (Total: 16500)
- ON HAND: Cash=11800, GCash=3000, Grab=1500 (Total: 16300)
- Expenses: 
  - Supplies=150 (Cash Register)
  - Cleaning=75 (Petty)
  - Change=25 (Change Fund)
- Expected Discrepancy: +50 (surplus)

Happy logging! 📝✨

