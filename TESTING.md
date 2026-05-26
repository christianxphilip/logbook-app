# Testing Guide for Logbook Application

## Pre-Testing Setup

1. Ensure MongoDB is running
2. Backend server is running on port 5000
3. Frontend dev server is running on port 5173
4. Browser is open at http://localhost:5173

## Test Checklist

### 1. Authentication Tests

#### Test 1.1: User Registration
- [ ] Navigate to login page
- [ ] Click "Don't have an account? Sign up"
- [ ] Try registering with username < 3 characters (should fail)
- [ ] Try registering with password < 6 characters (should fail)
- [ ] Register with valid credentials
- [ ] Verify automatic login after registration
- [ ] Verify redirect to dashboard

#### Test 1.2: User Login
- [ ] Logout from current session
- [ ] Try logging in with wrong credentials (should fail)
- [ ] Login with correct credentials
- [ ] Verify redirect to dashboard
- [ ] Verify user name appears in navbar

#### Test 1.3: Protected Routes
- [ ] Logout
- [ ] Try accessing /dashboard directly (should redirect to login)
- [ ] Try accessing /log-entry directly (should redirect to login)
- [ ] Try accessing /log-history directly (should redirect to login)

### 2. Log Entry Creation Tests

#### Test 2.1: Basic Entry Creation
- [ ] Navigate to "New Entry" page
- [ ] Verify all fields are present:
  - Date field (defaults to today)
  - Opening: Cash, Petty, Change Fund
  - Closing: Staff
  - Closing ON POS: Cash, GCash, Grab
  - Closing ON HAND: Cash, GCash, Grab
  - Closing: Petty, Change Fund
- [ ] Fill in sample data:
  - Date: Today
  - Opening Cash: 1000
  - Opening Petty: 500
  - Opening Change Fund: 200
  - Closing Staff: 100
  - ON POS Cash: 3000, GCash: 500, Grab: 300
  - ON HAND Cash: 2900, GCash: 500, Grab: 300
  - Closing Petty: 450, Change Fund: 200
- [ ] Click "Save Log Entry"
- [ ] Verify success message
- [ ] Verify redirect to history page

#### Test 2.2: Real-Time Calculations
Enter the following data and verify calculations:
- Opening Cash: 1000
- ON POS: Cash=3000, GCash=500, Grab=300
- ON HAND: Cash=2900, GCash=500, Grab=300

Expected calculations:
- [ ] ON POS Gross = 3800 (3000+500+300)
- [ ] ON POS Net = 2800 (3800-1000)
- [ ] ON HAND Gross = 3700 (2900+500+300)
- [ ] ON HAND Net = 2700 (3700-1000)
- [ ] Discrepancy = 100 (2800-2700-0)
- [ ] Remittance Cash = 1900 (2900-1000)
- [ ] Remittance GCash = 500

#### Test 2.3: Expenses Functionality
- [ ] Click "Add Expense"
- [ ] Fill in expense details:
  - Name: "Office Supplies"
  - Amount: 150
  - Deducted From: Cash Register
  - Remarks: "Paper and pens"
- [ ] Add another expense:
  - Name: "Utilities"
  - Amount: 200
  - Deducted From: Petty
- [ ] Verify calculations update:
  - Total Expenses (Cash Register) = 150
  - Discrepancy should decrease by 150
- [ ] Remove an expense
- [ ] Verify calculations update correctly
- [ ] Save the entry

#### Test 2.4: Form Validation
- [ ] Try submitting without date (should fail)
- [ ] Try submitting with negative amounts (should accept but may need validation)
- [ ] Try submitting with non-numeric values (should be prevented by input type)

### 3. Log History Tests

#### Test 3.1: View All Logs
- [ ] Navigate to "History" page
- [ ] Verify all saved logs appear in table
- [ ] Verify columns: Date, ON POS Gross, ON HAND Gross, Discrepancy, Remittance
- [ ] Verify discrepancy colors (green for positive, red for negative)

#### Test 3.2: Date Filtering
- [ ] Set start date to 7 days ago
- [ ] Set end date to today
- [ ] Verify filtered results
- [ ] Click "Clear Filters"
- [ ] Verify all logs appear again

#### Test 3.3: Pagination
- [ ] If more than 20 entries, verify pagination controls appear
- [ ] Click "Next" button
- [ ] Verify page 2 loads
- [ ] Click "Previous" button
- [ ] Verify page 1 loads

#### Test 3.4: Export to CSV
- [ ] Click "Export CSV" button
- [ ] Verify file downloads
- [ ] Open CSV file
- [ ] Verify data is correct and readable

#### Test 3.5: Log Actions
- [ ] Click "View" on a log entry
- [ ] Verify detail page shows all information
- [ ] Go back and click "Edit" on a log entry
- [ ] Modify some values
- [ ] Save changes
- [ ] Verify changes are reflected
- [ ] Click "Delete" on a log entry
- [ ] Confirm deletion
- [ ] Verify entry is removed

### 4. Log Details Tests

#### Test 4.1: View Complete Log
- [ ] Click "View" on any log entry
- [ ] Verify all sections are displayed:
  - Opening Balance (Cash, Petty, Change Fund)
  - Closing Staff
  - ON POS (Cash, GCash, Grab)
  - ON HAND (Cash, GCash, Grab)
  - Closing Petty and Change Fund
  - All expenses with details
  - All calculated results
- [ ] Verify calculations match expected values
- [ ] Verify discrepancy highlighting (green/red)

#### Test 4.2: Navigation
- [ ] Click "Edit" button
- [ ] Verify redirect to edit page
- [ ] Click "Back" button
- [ ] Verify return to history page

### 5. Dashboard Tests

#### Test 5.1: Statistics Cards
- [ ] Navigate to Dashboard
- [ ] Verify all stat cards display:
  - Total Logs
  - Total Discrepancy
  - Average Discrepancy
  - Total Expenses
  - Total Cash Remittance
  - Total GCash Remittance
  - Positive/Negative Discrepancies count
- [ ] Verify values are calculated correctly

#### Test 5.2: Discrepancy Trend Chart
- [ ] Verify line chart displays
- [ ] Hover over data points
- [ ] Verify tooltip shows correct values
- [ ] Verify last 7 days are shown

#### Test 5.3: Recent Logs Table
- [ ] Verify recent logs table shows up to 5 entries
- [ ] Verify "View All" link works
- [ ] Click "View" on a recent log
- [ ] Verify navigation works

#### Test 5.4: Quick Actions
- [ ] Click "+ New Entry" button
- [ ] Verify redirect to log entry page

### 6. Navigation Tests

#### Test 6.1: Navbar
- [ ] Verify navbar shows on all pages (except login)
- [ ] Click "Dashboard" link - verify navigation
- [ ] Click "New Entry" link - verify navigation
- [ ] Click "History" link - verify navigation
- [ ] Verify active page is highlighted
- [ ] Verify username is displayed
- [ ] Click "Logout" button
- [ ] Verify redirect to login page

#### Test 6.2: Browser Navigation
- [ ] Use browser back button
- [ ] Verify navigation works correctly
- [ ] Use browser forward button
- [ ] Verify navigation works correctly
- [ ] Refresh page
- [ ] Verify state is preserved (if logged in)

### 7. Edge Cases and Error Handling

#### Test 7.1: Network Errors
- [ ] Stop backend server
- [ ] Try creating a log entry
- [ ] Verify error message appears
- [ ] Restart backend server
- [ ] Try again - should work

#### Test 7.2: Invalid Data
- [ ] Try creating a log with very large numbers
- [ ] Verify calculations still work
- [ ] Try with decimal places (e.g., 1234.56)
- [ ] Verify proper rounding

#### Test 7.3: Empty States
- [ ] Delete all log entries
- [ ] View history page - verify empty state message
- [ ] View dashboard - verify handles 0 logs
- [ ] Create a new entry - verify everything works

#### Test 7.4: Concurrent Sessions
- [ ] Login from another browser/incognito
- [ ] Create entries in both sessions
- [ ] Verify both sessions work independently
- [ ] Logout from one session
- [ ] Verify other session remains active

### 8. Responsive Design Tests

#### Test 8.1: Mobile View
- [ ] Resize browser to mobile width (< 768px)
- [ ] Verify layout adapts
- [ ] Verify all buttons are accessible
- [ ] Verify tables scroll horizontally if needed
- [ ] Test on actual mobile device if possible

#### Test 8.2: Tablet View
- [ ] Resize browser to tablet width (768px - 1024px)
- [ ] Verify layout adapts
- [ ] Verify grid layouts adjust

### 9. Performance Tests

#### Test 9.1: Load Time
- [ ] Clear browser cache
- [ ] Load application
- [ ] Verify page loads within 2-3 seconds

#### Test 9.2: Large Dataset
- [ ] Create 50+ log entries
- [ ] Verify history page loads quickly
- [ ] Verify pagination works smoothly
- [ ] Verify dashboard calculations are correct

### 10. Data Integrity Tests

#### Test 10.1: Calculation Accuracy
Use these test values to verify calculations:

**Scenario 1:**
- Opening Cash: 5000
- ON POS: Cash=12000, GCash=3000, Grab=1500
- ON HAND: Cash=11800, GCash=3000, Grab=1500
- Expenses (Cash Register): 150

Expected:
- ON POS Gross: 16500
- ON POS Net: 11500
- ON HAND Gross: 16300
- ON HAND Net: 11300
- Discrepancy: 50 (11500 - 11300 - 150)
- Remittance Cash: 6800
- Remittance GCash: 3000

**Scenario 2:**
- Opening Cash: 2000
- ON POS: Cash=8000, GCash=2500, Grab=800
- ON HAND: Cash=7900, GCash=2500, Grab=800
- Expenses (Cash Register): 50, 75, 25 (total 150)

Expected:
- ON POS Gross: 11300
- ON POS Net: 9300
- ON HAND Gross: 11200
- ON HAND Net: 9200
- Discrepancy: -50 (9300 - 9200 - 150)
- Remittance Cash: 5900
- Remittance GCash: 2500

## Test Results

Record your test results:

- Date Tested: ___________
- Tester: ___________
- Total Tests: ___________
- Passed: ___________
- Failed: ___________
- Issues Found: ___________

## Known Issues

Document any issues found during testing:

1. 
2. 
3. 

## Notes

Add any additional observations or comments:

