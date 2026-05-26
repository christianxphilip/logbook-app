# 🎉 Espro Logbook - V2.7.0

## Complete Daily Cash Management System

A full-stack web application for managing daily cash register logs, built with React, Node.js, Express, and MongoDB.

---

## 🚀 Quick Start

### Start Everything (One Command)
```bash
cd logbook-app
./start.sh
```

### Access the Application
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:9000
- **MongoDB**: localhost:27017

### Default Admin Credentials
- **Username**: admin
- **Password**: admin123

---

## ✨ Key Features

### 💾 Auto-Save & Draft Recovery (NEW!)
- **Automatic saving** as you type
- **Crash protection** - data recovered after browser closure
- **Visual indicators** - know when your work is safe
- **Manual override** - clear draft if needed
- See: `USER_GUIDE_AUTO_SAVE.md` for details

### 📊 Smart Calculations
- **ON POS vs ON HAND comparison**
- **Automatic gross and net totals**
- **Discrepancy detection** with formula display
- **Color-coded alerts** (Balanced/Shortage/Surplus)

### 💰 Expense Management
- **Modal-based expense entry**
- **Table display with color-coded categories**
- **Real-time category summaries**
- **Deduct from Cash Register, Petty, or Change Fund**

### 🔄 Auto-Fill Opening Balances
- **Petty and Change Fund** auto-filled from previous day
- **Cash** must be entered manually
- **Replenishment** support for adding funds back

### 🔐 Smart Authentication
- **Public access** for log entry and history
- **Admin dashboard** protected by login
- **JWT-based authentication**

### 📱 Modern UI/UX
- **Responsive design** (optimized for laptops)
- **Confirmation modals** before saving
- **Real-time validation**
- **Beautiful alerts and indicators**

---

## 📋 Workflow

### Morning Shift (Opening Staff)
1. Open the log entry page
2. Enter opening staff name
3. Enter opening cash (manual)
4. Verify opening petty/change fund (auto-filled)
5. Add expenses throughout the day
6. Close browser (data auto-saved! ✅)

### Evening Shift (Closing Staff)
1. Open log entry page
2. See restored draft from morning
3. Add any remaining expenses
4. Enter closing staff name
5. Count and enter ON POS
6. Count and enter ON HAND
7. Review discrepancy
8. Submit log

### Admin
1. Login at `/login`
2. Access dashboard at `/dashboard`
3. View analytics:
   - Total logs count
   - Total discrepancy
   - Average discrepancy
   - Total expenses
   - Recent logs list

---

## 🧮 Calculations Explained

### ON POS Gross
```
Cash + GCash + Grab
```

### ON POS Net
```
ON POS Gross - Opening Cash
```

### ON HAND Gross
```
Cash + GCash + Grab
```

### ON HAND Net
```
ON HAND Gross - Opening Cash
```

### Discrepancy
```
(ON HAND Net - ON POS Net) + Expenses (Cash Register)
```

**Ideally**: Discrepancy should be **₱0.00** (balanced)
- **Negative** = Shortage ⚠️
- **Positive** = Surplus ⚠️

### Remittance
```
Cash: (Cash ON HAND - Opening Cash)
GCash: GCash ON HAND
Grab: Grab ON HAND
```

### Auto-Calculated Closing
```
Closing Petty = Opening Petty - Expenses (Petty) + Replenishment (Petty)
Closing Change Fund = Opening Change Fund - Expenses (CF) + Replenishment (CF)
```

---

## 📁 Project Structure

```
logbook-app/
├── backend/
│   ├── src/
│   │   ├── config/          # Database config
│   │   ├── models/          # MongoDB schemas
│   │   ├── routes/          # API endpoints
│   │   ├── services/        # Business logic (calculations)
│   │   ├── middleware/      # Auth & error handling
│   │   └── server.js        # Express app
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API calls
│   │   ├── context/         # Auth context
│   │   └── utils/           # Helpers
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml       # Full stack orchestration
├── start.sh                 # One-command startup
└── README.md               # This file
```

---

## 🛠️ Technology Stack

### Frontend
- **React 18** - UI library
- **React Router** - Navigation
- **Axios** - HTTP client
- **Tailwind CSS** - Styling
- **Vite** - Build tool

### Backend
- **Node.js** - Runtime
- **Express** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing

### DevOps
- **Docker** - Containerization
- **Docker Compose** - Orchestration

---

## 🔧 Development

### Without Docker
```bash
# Backend
cd backend
npm install
npm run dev

# Frontend
cd frontend
npm install
npm run dev
```

### With Docker (Recommended)
```bash
./start.sh
```

---

## 📚 Documentation

- **Quick Start**: `QUICK_START_V2.md`
- **Auto-Save Guide**: `USER_GUIDE_AUTO_SAVE.md`
- **Technical Details**: `AUTO_SAVE_DRAFT_V2.7.0.md`
- **Docker Guide**: `DOCKER_GUIDE.md`
- **API Documentation**: See backend routes
- **Change History**: `CHANGES_SUMMARY_V2.md`

---

## 🎯 Features by Version

### V2.7.0 (Latest)
- ✅ Auto-save to localStorage
- ✅ Draft recovery on page load
- ✅ Visual indicators (Draft Restored / Auto-Save Enabled)
- ✅ Clear draft functionality

### V2.6.0
- ✅ Replenishment moved to closing section
- ✅ Dashboard total logs shows count (not pesos)

### V2.5.0
- ✅ Auto-calculate closing petty/change fund
- ✅ Auto-fill opening balances from latest log
- ✅ Replenishment section for adding funds back

### V2.4.0
- ✅ Confirmation modal before saving
- ✅ Enhanced discrepancy display
- ✅ Automatic decimal formatting (.00)

### V2.3.0
- ✅ Expense modal redesign
- ✅ Expense table display
- ✅ Opening staff text field

### V2.2.0
- ✅ Formula displays for calculations
- ✅ Corrected ON POS/ON HAND Net calculations
- ✅ Enhanced UI/UX

### V2.1.0
- ✅ Removed login requirement for log entry
- ✅ Changed app name to "Espro Logbook"
- ✅ Fixed discrepancy formula

### V2.0.0
- ✅ Full Docker support
- ✅ Port changed to 9000
- ✅ Docker Compose orchestration

### V1.0.0
- ✅ Initial release
- ✅ Basic log entry
- ✅ Dashboard
- ✅ Authentication

---

## 🧪 Testing

### Test Auto-Save
1. Enter some data
2. Close browser
3. Reopen
4. Verify data is restored

### Test Log Entry
1. Fill all fields
2. Verify calculations
3. Submit
4. Check in log history

### Test Dashboard
1. Login as admin
2. Verify statistics
3. Check recent logs

---

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Find process
lsof -i :9000
lsof -i :5173

# Kill process
kill -9 <PID>
```

### Docker Issues
```bash
# Stop all containers
docker-compose down

# Remove all containers and volumes
docker-compose down -v

# Rebuild
./start.sh
```

### Draft Not Restoring
- Check browser storage settings
- Ensure cookies/localStorage enabled
- Try different browser
- See `USER_GUIDE_AUTO_SAVE.md`

---

## 🚀 Production Deployment

### Environment Variables
```bash
# Backend
NODE_ENV=production
PORT=9000
MONGODB_URI=mongodb://...
JWT_SECRET=your-secret-key

# Frontend
VITE_API_URL=https://api.yourdomain.com
```

### Build for Production
```bash
# Backend
cd backend
npm run build

# Frontend
cd frontend
npm run build
```

---

## 📊 API Endpoints

### Public Routes
- `GET /api/logs` - Get all logs
- `POST /api/logs` - Create log
- `GET /api/logs/:id` - Get single log
- `PUT /api/logs/:id` - Update log
- `DELETE /api/logs/:id` - Delete log

### Protected Routes (Require Auth)
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login
- `GET /api/dashboard/stats` - Dashboard stats

---

## 👥 Contributors

- **Developer**: Claude (Anthropic)
- **Project Owner**: Espro
- **Version**: 2.7.0
- **Last Updated**: January 2025

---

## 📄 License

Private/Internal Use Only

---

## 🆘 Support

For issues or questions:
1. Check documentation files
2. Review error logs
3. Contact system administrator

---

## 🎉 What's Next?

Possible future enhancements:
- 📱 Mobile app version
- 📊 Advanced analytics
- 📧 Email notifications
- 🔔 Alert system
- 📦 Export to Excel
- 🔍 Search and filters
- 📅 Date range reports

---

**Status**: ✅ Production Ready  
**Version**: 2.7.0  
**Build**: Stable  
**Last Updated**: January 2025

---

*Made with ❤️ for Espro*
