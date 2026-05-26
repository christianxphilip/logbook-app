# 📋 Changelog - Espro Logbook

All notable changes to this project will be documented in this file.

---

## [V2.7.0] - 2025-01-XX

### 🎉 Major Feature: Auto-Save & Draft Recovery

#### Added
- ✅ **Automatic draft saving to localStorage**
  - Saves form data as you type
  - No manual action required
  - Works completely offline
  - Protects against browser closures, crashes, and restarts

- ✅ **Automatic draft recovery**
  - Restores data when returning to page
  - Visual indicator: "💾 Draft Restored"
  - Seamless continuation of work

- ✅ **Draft management**
  - "Clear Draft" button to start fresh
  - Confirmation before clearing
  - Auto-clear after successful submission
  - Reloads opening balances when cleared

- ✅ **Visual indicators**
  - "✨ Auto-Save Enabled" for fresh entries
  - "💾 Draft Restored" when draft recovered
  - Clear feedback for user confidence

#### Files Modified
- `frontend/src/pages/LogEntry.jsx`

#### Documentation Added
- `AUTO_SAVE_DRAFT_V2.7.0.md` - Technical documentation
- `USER_GUIDE_AUTO_SAVE.md` - User-friendly guide
- `README.md` - Updated main README

---

## [V2.6.0] - 2025-01-XX

### 🎨 UI/UX Improvements

#### Changed
- ✅ **Replenishment section moved to closing**
  - Now inside closing section (above petty/change fund)
  - Better logical flow
  - More intuitive placement

- ✅ **Dashboard total logs display**
  - Changed from peso amount to count
  - Shows "25" instead of "₱25.00"
  - More accurate representation

#### Files Modified
- `frontend/src/components/ClosingForm.jsx`
- `frontend/src/pages/LogEntry.jsx`
- `frontend/src/components/StatsCard.jsx`
- `frontend/src/pages/Dashboard.jsx`

#### Files Deleted
- `frontend/src/components/ReplenishmentForm.jsx` (merged into ClosingForm)

---

## [V2.5.0] - 2025-01-XX

### 🔄 Auto-Fill & Auto-Calculate Features

#### Added
- ✅ **Auto-calculate closing balances**
  - Closing Petty = Opening - Expenses + Replenishment
  - Closing Change Fund = Opening - Expenses + Replenishment
  - Fields are read-only (auto-calculated)

- ✅ **Auto-fill opening balances**
  - Opening Petty loaded from latest log
  - Opening Change Fund loaded from latest log
  - Opening Cash explicitly NOT auto-filled (manual entry)

- ✅ **Replenishment section**
  - Add money back to Petty
  - Add money back to Change Fund
  - Shows summary when amounts entered

#### Files Modified
- `backend/src/models/LogEntry.js` - Added replenishment fields
- `frontend/src/components/ClosingForm.jsx`
- `frontend/src/components/ReplenishmentForm.jsx` (new)
- `frontend/src/pages/LogEntry.jsx`
- `frontend/src/services/logService.js` - Added getLatestLog

---

## [V2.4.0] - 2025-01-XX

### ✨ Enhanced User Experience

#### Added
- ✅ **Confirmation modal before saving**
  - Shows calculated values
  - Highlights balanced/shortage/surplus
  - Color-coded for clarity
  - Clear warning messages

- ✅ **Automatic decimal formatting**
  - All number inputs format to 2 decimals on blur
  - Consistent display throughout
  - Professional appearance

- ✅ **Opening staff text field**
  - Record who opened the register
  - Separate from closing staff

- ✅ **Enhanced discrepancy display**
  - Status badges (BALANCED, SHORTAGE, SURPLUS)
  - Color-coded boxes
  - Detailed messages
  - Formula breakdown display

#### Files Modified
- `backend/src/models/LogEntry.js` - Added opening.staff
- `frontend/src/components/OpeningBalanceForm.jsx`
- `frontend/src/components/ClosingForm.jsx`
- `frontend/src/components/CalculatedResults.jsx`
- `frontend/src/components/ConfirmationModal.jsx` (new)
- `frontend/src/pages/LogEntry.jsx`

---

## [V2.3.0] - 2025-01-XX

### 💰 Expense Management Redesign

#### Changed
- ✅ **Modal-based expense entry**
  - Clean popup form
  - Better UX
  - Prevents accidental form submission
  - Uses createPortal for proper rendering

- ✅ **Table display for expenses**
  - Professional layout
  - Color-coded badges by category
  - Easy to scan
  - Confirmation before delete

- ✅ **Category summaries**
  - Shows totals by Cash Register, Petty, Change Fund
  - Real-time updates
  - Clear breakdown

#### Files Modified
- `frontend/src/components/ExpensesForm.jsx`
- `frontend/src/components/ExpenseModal.jsx` (new)

---

## [V2.2.0] - 2025-01-XX

### 🧮 Calculation Enhancements

#### Changed
- ✅ **Formula displays**
  - ON POS Net shows: (Gross - Opening Cash: ₱X.XX)
  - ON HAND Net shows: (Gross - Opening Cash: ₱X.XX)
  - Discrepancy shows: (HAND Net - POS Net + Exp CR)

- ✅ **Corrected calculations**
  - ON POS Net = ON POS Gross - Opening Cash
  - ON HAND Net = ON HAND Gross - Opening Cash
  - Both consistently subtract opening balance

#### Files Modified
- `backend/src/services/calculationService.js`
- `frontend/src/components/ClosingForm.jsx`
- `frontend/src/components/CalculatedResults.jsx`

---

## [V2.1.0] - 2025-01-XX

### 🔐 Authentication Model Update

#### Changed
- ✅ **Removed login requirement for logs**
  - Log entry page is public
  - Log history is public
  - Dashboard still requires login

- ✅ **UI updates**
  - App name changed to "Espro Logbook"
  - "Admin Login" button for dashboard access
  - Login page has "Back to Logbook" link
  - Navbar hidden on login page

#### Files Modified
- `backend/src/routes/logs.js` - Removed auth middleware
- `backend/src/models/LogEntry.js` - createdBy not required
- `frontend/src/App.jsx` - Updated routes
- `frontend/src/components/Navbar.jsx`
- `frontend/src/pages/Login.jsx`

---

## [V2.0.0] - 2025-01-XX

### 🐋 Docker Integration

#### Added
- ✅ **Full Docker support**
  - Backend Dockerfile
  - Frontend Dockerfile
  - MongoDB container
  - Docker Compose orchestration

- ✅ **Port change**
  - Backend moved from 5000 to 9000
  - Avoids conflicts with other services

- ✅ **One-command startup**
  - `./start.sh` script
  - Builds and starts everything
  - Shows status and URLs

#### Files Added
- `Dockerfile` (backend, frontend)
- `docker-compose.yml`
- `start.sh`
- `.dockerignore`

---

## [V1.0.0] - 2025-01-XX

### 🎉 Initial Release

#### Features
- ✅ **Log Entry Management**
  - Opening balances (cash, petty, change fund)
  - Closing counts (ON POS, ON HAND)
  - Expense tracking
  - Automatic calculations

- ✅ **Dashboard**
  - Statistics overview
  - Recent logs
  - Analytics

- ✅ **Authentication**
  - User registration
  - Login/Logout
  - JWT tokens
  - Protected routes

- ✅ **Calculations**
  - Gross/Net totals
  - Discrepancy detection
  - Remittance amounts

#### Tech Stack
- React 18
- Node.js + Express
- MongoDB + Mongoose
- Tailwind CSS
- JWT Authentication

---

## Summary by Category

### 🎯 Core Features
- Log entry creation/editing
- Dashboard analytics
- Authentication system
- Automatic calculations

### 💾 Data Protection
- Auto-save to localStorage (V2.7.0)
- Draft recovery (V2.7.0)
- Data persistence
- Validation

### 🧮 Calculations
- ON POS vs ON HAND comparison
- Discrepancy detection
- Remittance calculation
- Auto-calculate closing (V2.5.0)

### 💰 Expense Management
- Modal-based entry (V2.3.0)
- Table display (V2.3.0)
- Category summaries (V2.3.0)
- Multiple deduction sources

### 🔄 Automation
- Auto-fill opening balances (V2.5.0)
- Auto-calculate closing (V2.5.0)
- Auto-save drafts (V2.7.0)
- Auto-recovery (V2.7.0)

### 🎨 UI/UX
- Confirmation modals (V2.4.0)
- Visual indicators (V2.7.0)
- Color-coded alerts
- Responsive design
- Formula displays (V2.2.0)

### 🔐 Security
- JWT authentication
- Password hashing
- Protected routes
- Public/private access

### 🐋 DevOps
- Docker containers (V2.0.0)
- Docker Compose (V2.0.0)
- One-command startup (V2.0.0)
- Easy deployment

---

## Breaking Changes

### V2.0.0
- Port changed from 5000 to 9000
- Docker required for deployment
- Environment variables changed

### V2.1.0
- Log routes are now public (no auth required)
- createdBy field is optional

---

## Migration Guide

### From V2.6.0 to V2.7.0
- No migration needed
- Auto-save works automatically
- Existing logs unaffected

### From V2.5.0 to V2.6.0
- No migration needed
- UI changes only

### From V2.4.0 to V2.5.0
- No database migration needed
- Replenishment fields added (default 0)
- Existing logs work as before

---

## Upcoming Features (Roadmap)

### Planned
- 📱 Mobile responsive improvements
- 📊 Advanced analytics
- 📧 Email notifications
- 🔔 Alert system
- 📦 Export to Excel
- 🔍 Search and filters
- 📅 Date range reports

### Under Consideration
- Multi-user roles
- Approval workflows
- Audit logs
- API documentation
- Backup/restore
- Cloud sync for drafts

---

**Current Version**: V2.7.0  
**Status**: Production Ready  
**Last Updated**: January 2025

