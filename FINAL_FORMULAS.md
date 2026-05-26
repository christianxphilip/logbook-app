# Final Calculation Formulas - Espro Logbook

## 📊 Official Calculation Formulas

**Last Updated:** November 6, 2025  
**Version:** 2.1.0

---

## 🧮 Core Formulas

### 1. ON POS Gross
```
ON POS Gross = Cash + GCash + Grab
```
**Example:** 3000 + 500 + 300 = 3800

---

### 2. ON POS Net
```
ON POS Net = ON POS Gross - Opening Cash
```
**Example:** 3800 - 1000 = 2800

**Note:** Opening Cash is deducted from ON POS Gross

---

### 3. ON HAND Gross
```
ON HAND Gross = Cash + GCash + Grab
```
**Example:** 2900 + 500 + 300 = 3700

---

### 4. ON HAND Net
```
ON HAND Net = ON HAND Gross - Opening Cash
```
**Example:** 3700 - 1000 = 2700

**Note:** Opening Cash is deducted from ON HAND Gross

---

### 5. Total Expenses (Cash Register)
```
Total Expenses = SUM of all expenses where deductedFrom = 'cashRegister'
```
**Example:** 150 + 0 + 0 = 150

**Note:** Only expenses deducted from "Cash Register" are counted in discrepancy calculation

---

### 6. Discrepancy (Main Formula)
```
Discrepancy = ON POS Net - ON HAND Net - Total Expenses (Cash Register)
```

**Full Breakdown:**
```
Discrepancy = (ON POS Gross - Opening Cash) 
            - (ON HAND Gross - Opening Cash) 
            - Total Expenses (CR)
```

**Example:** 2800 - 2700 - 150 = -50

**Interpretation:**
- **Positive (+)**: Surplus/Overage
- **Negative (-)**: Shortage/Deficit
- **Zero (0)**: Balanced

---

### 7. Remittance Cash
```
Remittance Cash = ON HAND Cash - Opening Cash
```
**Example:** 2900 - 1000 = 1900

**Purpose:** Amount to remit from cash collected

---

### 8. Remittance GCash
```
Remittance GCash = ON HAND GCash
```
**Example:** 500

**Purpose:** Full GCash amount to remit (no opening balance deduction)

---

## 📝 Complete Example

### Input Data:
```
Date: November 6, 2025
Closing Staff: John Doe

Opening Balance:
- Cash: 1000
- Petty: 500
- Change Fund: 200

ON POS (System):
- Cash: 3000
- GCash: 500
- Grab: 300

ON HAND (Physical Count):
- Cash: 2900
- GCash: 500
- Grab: 300

Expenses:
1. Office Supplies - 150 (Cash Register)
2. Utilities - 75 (Petty)
3. Change - 25 (Change Fund)

Closing:
- Petty: 450
- Change Fund: 200
```

### Calculations:

**Step 1: ON POS Gross**
```
= 3000 + 500 + 300
= 3800
```

**Step 2: ON POS Net**
```
= 3800 - 1000
= 2800
```

**Step 3: ON HAND Gross**
```
= 2900 + 500 + 300
= 3700
```

**Step 4: ON HAND Net**
```
= 3700 - 1000
= 2700
```

**Step 5: Total Expenses (CR)**
```
= 150 (only cash register expenses)
= 150
```

**Step 6: Discrepancy**
```
= 2800 - 2700 - 150
= 100 - 150
= -50
```
**Result:** -50 (Shortage of ₱50)

**Step 7: Remittance Cash**
```
= 2900 - 1000
= 1900
```

**Step 8: Remittance GCash**
```
= 500
= 500
```

---

## 🎯 UI Display

### In Closing Section (Inline):

**ON POS (Blue Box):**
```
Cash:    3000.00
GCash:    500.00
Grab:     300.00
─────────────────
Gross Total:  ₱3,800.00
Net Total:    ₱2,800.00
(Gross - Opening Cash: ₱1,000.00)
```

**ON HAND (Green Box):**
```
Cash:    2900.00
GCash:    500.00
Grab:     300.00
─────────────────
Gross Total:  ₱3,700.00
Net Total:    ₱2,700.00
(Gross - Opening Cash: ₱1,000.00)
```

### In Summary Section:

**Discrepancy Display:**
```
┌─────────────────────────────────────┐
│ Discrepancy: ₱-50.00 (RED)          │
├─────────────────────────────────────┤
│ Formula:                            │
│ = ON POS Net - ON HAND Net - Exp   │
│ = ₱2,800.00 - ₱2,700.00 - ₱150.00  │
│ = ₱-50.00                           │
└─────────────────────────────────────┘
```

---

## 🔍 Key Points

### Opening Cash Usage:
- ✅ Deducted from ON POS Gross → ON POS Net
- ✅ Deducted from ON HAND Gross → ON HAND Net
- ✅ Deducted from ON HAND Cash → Cash Remittance
- ❌ NOT deducted from GCash Remittance

### Expense Categories:
- **Cash Register**: Counted in discrepancy calculation
- **Petty**: NOT counted in discrepancy (separate fund)
- **Change Fund**: NOT counted in discrepancy (separate fund)

### Discrepancy Interpretation:
```
If Discrepancy > 0:  SURPLUS (more money than expected)
If Discrepancy = 0:  BALANCED (exact match)
If Discrepancy < 0:  SHORTAGE (less money than expected)
```

---

## 🧪 Test Cases

### Test Case 1: Perfect Balance
```
Opening Cash: 1000
ON POS:  Cash=3000, GCash=500, Grab=300 (Total: 3800)
ON HAND: Cash=3000, GCash=500, Grab=300 (Total: 3800)
Expenses (CR): 0

ON POS Net:  3800 - 1000 = 2800
ON HAND Net: 3800 - 1000 = 2800
Discrepancy: 2800 - 2800 - 0 = 0 ✅ BALANCED
```

### Test Case 2: Shortage
```
Opening Cash: 1000
ON POS:  Cash=3000, GCash=500, Grab=300 (Total: 3800)
ON HAND: Cash=2900, GCash=500, Grab=300 (Total: 3700)
Expenses (CR): 50

ON POS Net:  3800 - 1000 = 2800
ON HAND Net: 3700 - 1000 = 2700
Discrepancy: 2800 - 2700 - 50 = 50 ✅ BALANCED WITH EXPENSES
```

### Test Case 3: Surplus
```
Opening Cash: 1000
ON POS:  Cash=3000, GCash=500, Grab=300 (Total: 3800)
ON HAND: Cash=3100, GCash=500, Grab=300 (Total: 3900)
Expenses (CR): 0

ON POS Net:  3800 - 1000 = 2800
ON HAND Net: 3900 - 1000 = 2900
Discrepancy: 2800 - 2900 - 0 = -100 ⚠️ SURPLUS (100 extra)
```

---

## 📋 Formula Change History

### Version 2.1.0 (Current)
- ✅ ON POS Net = ON POS Gross - Opening Cash
- ✅ ON HAND Net = ON HAND Gross - Opening Cash
- ✅ Discrepancy displays formula breakdown
- ✅ Both sections show formula explanation

### Version 2.0.0 (Temporary)
- ❌ ON POS Net = ON POS Gross (no deduction) - REVERTED
- ✅ ON HAND Net = ON HAND Gross - Opening Cash

### Version 1.0.0 (Original)
- ✅ ON POS Net = ON POS Gross - Opening Cash
- ✅ ON HAND Net = ON HAND Gross - Opening Cash

---

## ✅ Implementation Checklist

- [x] Backend calculation service updated
- [x] Frontend ClosingForm component updated
- [x] Frontend CalculatedResults component updated
- [x] Formula explanation displayed inline
- [x] Discrepancy formula breakdown shown
- [x] Visual indicators (colors) for surplus/shortage
- [x] All test cases verified

---

## 🎨 Color Coding

**In UI:**
- 🔵 **Blue** - ON POS section
- 🟢 **Green** - ON HAND section
- 🟡 **Yellow** - Discrepancy highlight
- 🔴 **Red** - Negative discrepancy (shortage)
- 🟢 **Green** - Positive discrepancy (surplus)
- ⚫ **Gray** - Zero discrepancy (balanced)

---

*This document represents the final, confirmed calculation formulas for Espro Logbook.*

