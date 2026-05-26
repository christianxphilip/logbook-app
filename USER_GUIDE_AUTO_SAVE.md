# 📖 User Guide: Auto-Save Feature

## What Is Auto-Save?

The logbook now automatically saves your work as you type! If your browser closes or computer restarts, your data is safe and will be restored when you return.

---

## How It Works

### 🟢 When Creating a New Log

**You'll see this indicator:**
```
✨ Auto-Save Enabled
```

**This means:**
- Your data is being saved automatically
- No need to click anything
- Safe from accidental closures

### 🔵 When Returning After a Closure

**You'll see this indicator:**
```
💾 Draft Restored  [Clear Draft]
```

**This means:**
- Your previous work was recovered
- All data is back
- You can continue where you left off

---

## Common Scenarios

### 📝 Morning Shift (Opening Staff)

**What you do:**
1. Open the log entry page
2. Fill in:
   - Opening staff name
   - Opening cash, petty, change fund
3. Add expenses as they occur throughout the day

**What happens automatically:**
- Every change is saved instantly
- If you close the browser (accidentally or on purpose)
- When you return → All your data is there! ✅

**Why this is helpful:**
- Morning staff enters opening data
- Browser can be closed
- Evening staff opens browser later
- Data is still there to complete closing

---

### 🌙 Evening Shift (Closing Staff)

**What you do:**
1. Open the log entry page
2. See the restored draft with morning data
3. Complete the closing section:
   - Closing staff name
   - ON POS and ON HAND counts
   - Verify expenses
4. Submit the log

**What happens:**
- Draft is automatically cleared after successful submission
- Next day starts fresh
- Opening balances loaded from yesterday's closing

---

### 🔄 Starting Fresh (Discard Draft)

**If you want to discard the saved draft:**

1. Look for the "Clear Draft" button (red)
2. Click it
3. Confirm the dialog
4. Form resets to fresh state
5. Opening balances loaded from latest log

**Use this when:**
- Wrong day was being entered
- Need to restart completely
- Testing the system
- Draft has errors

---

## Visual Guide

### Creating New Entry (Auto-Save Active)
```
┌────────────────────────────────────────────┐
│ New Log Entry          ✨ Auto-Save Enabled│
├────────────────────────────────────────────┤
│                                            │
│ Date: [2025-01-15]                         │
│                                            │
│ Opening Staff (Name): [John Doe]  ← Saved!│
│ Opening Cash: [1,500.00]          ← Saved!│
│ Opening Petty: [500.00]           ← Saved!│
│ Opening Change Fund: [300.00]     ← Saved!│
│                                            │
│ All changes saved automatically! ✨        │
└────────────────────────────────────────────┘
```

### Returning to Restored Draft
```
┌────────────────────────────────────────────┐
│ New Log Entry   💾 Draft Restored [Clear] │
├────────────────────────────────────────────┤
│                                            │
│ ✅ Your previous work has been restored!  │
│                                            │
│ Date: [2025-01-15]                         │
│                                            │
│ Opening Staff (Name): [John Doe]           │
│ Opening Cash: [1,500.00]                   │
│ Opening Petty: [500.00]                    │
│ Opening Change Fund: [300.00]              │
│                                            │
│ Expenses:                                  │
│ - Gasoline (₱250.00) - From Change Fund   │
│ - Office Supplies (₱180.00) - From Petty  │
│                                            │
│ Continue from where you left off! 🎉      │
└────────────────────────────────────────────┘
```

---

## Frequently Asked Questions

### ❓ Is my data saved to the server?

**Not during entry:**
- While entering data → Saved to your browser only
- When you click "Submit Log" → Saved to server
- Draft is local to your computer/browser

**Benefits:**
- Works even without internet
- Very fast (no server round-trips)
- Private until you submit

### ❓ What happens if I use a different browser?

**Draft is browser-specific:**
- Saved in Chrome → Available in Chrome
- Saved in Firefox → Available in Firefox
- Different browsers = different drafts

### ❓ What if I open the page on a different computer?

**Draft is computer-specific:**
- Each device has its own draft
- Not synced between devices
- Allows multiple staff to work simultaneously

### ❓ How long does the draft stay saved?

**Until you:**
- Submit the log successfully (auto-cleared)
- Click "Clear Draft" (manually cleared)
- Clear browser data
- Use browser's "Clear History/Cache"

**Recommendation:** Submit logs within the same day

### ❓ Can I have multiple drafts?

**Currently: One draft at a time**
- New entry overwrites previous draft
- Best practice: Complete one log before starting another

### ❓ What if the auto-save fails?

**Very unlikely, but if it does:**
- Check browser console for errors
- Try refreshing the page
- Manually save progress by submitting
- Contact admin if issue persists

### ❓ Does this work offline?

**Yes! Completely offline-capable:**
- Draft saving works without internet
- Draft recovery works without internet
- Only submission requires internet

---

## Best Practices

### ✅ DO:
- Let auto-save do its job (it's automatic!)
- Complete and submit logs within the same day
- Use "Clear Draft" if you need to restart
- Trust the system - your data is safe

### ❌ DON'T:
- Don't manually save (it's automatic)
- Don't worry about browser closures
- Don't clear browser data unnecessarily
- Don't leave drafts for multiple days

---

## Troubleshooting

### 🔴 Draft Didn't Restore

**Possible reasons:**
1. Browser data was cleared
2. Using a different browser
3. Using a different computer
4. Browser storage is disabled

**Solution:**
- Enable browser cookies/storage
- Use the same browser/device
- Enter data fresh (opening balances auto-fill from latest log)

### 🔴 Can't Clear Draft

**Possible reasons:**
1. Browser permission issue
2. JavaScript error

**Solution:**
- Refresh the page
- Try clearing browser cache
- Contact admin if persists

---

## Tips for Smooth Operation

### 🌅 Morning Staff
1. Open log entry page
2. Verify date is correct
3. Enter opening staff name
4. Enter opening cash (manual)
5. Verify opening petty/change fund (auto-filled)
6. Add expenses as they occur
7. Close browser when done (data is safe!)

### 🌆 Evening Staff
1. Open log entry page
2. See restored draft from morning
3. Add any remaining expenses
4. Enter closing staff name
5. Count and enter ON POS
6. Count and enter ON HAND
7. Review calculated discrepancy
8. Submit the log ✅

---

## Summary

### Key Points
- ✅ **Automatic** - No manual action needed
- ✅ **Safe** - Data protected from closures
- ✅ **Local** - Saved in browser for speed
- ✅ **Smart** - Cleared after submission
- ✅ **Visual** - Clear indicators
- ✅ **Reliable** - Works offline

### Remember
**You don't need to worry about losing your work anymore!** The system has your back. Just enter your data, and it's automatically protected. 💪

---

**Need Help?** Contact your system administrator or refer to the technical documentation.

**Version:** 2.7.0  
**Last Updated:** January 2025

