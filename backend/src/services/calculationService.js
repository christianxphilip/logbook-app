/**
 * Calculation Service
 * Handles all business logic calculations for log entries
 */

/**
 * Calculate all fields for a log entry
 * @param {Object} logData - The log entry data
 * @returns {Object} - Calculated values
 */
export const calculateLogEntry = (logData) => {
  const { opening, closing, expenses } = logData;

  // Extract values
  const openingCash = opening?.cash || 0;
  const onPosCash = closing?.onPos?.cash || 0;
  const onPosGcash = closing?.onPos?.gcash || 0;
  const onPosGrab = closing?.onPos?.grab || 0;
  const onHandCash = closing?.onHand?.cash || 0;
  const onHandGcash = closing?.onHand?.gcash || 0;
  const onHandGrab = closing?.onHand?.grab || 0;

  // 1. ON POS Gross = Cash + GCash + Grab
  const onPosGross = onPosCash + onPosGcash + onPosGrab;

  // 2. ON POS Net = ON POS Gross - Opening Cash
  const onPosNet = onPosGross - openingCash;

  // 3. ON HAND Gross = Cash + GCash + Grab
  const onHandGross = onHandCash + onHandGcash + onHandGrab;

  // 4. ON HAND Net = ON HAND Gross - Opening Cash
  const onHandNet = onHandGross - openingCash;

  // 5. Total Expenses (Cash Register) = Sum of expenses where deductedFrom === 'cashRegister'
  const totalExpensesCashRegister = expenses
    ? expenses
      .filter((expense) => expense.deductedFrom === 'cashRegister')
      .reduce((sum, expense) => sum + (expense.amount || 0), 0)
    : 0;

  // 6. Discrepancy = (ON HAND Net - ON POS Net) + (Total Expenses Cash Register)
  const discrepancy = (onHandNet - onPosNet) + totalExpensesCashRegister;

  // 6a. Cash Discrepancy = (ON HAND Cash - ON POS Cash) + (Total Expenses Cash Register)
  const discrepancyCash = (onHandCash - onPosCash) + totalExpensesCashRegister;

  // 6b. GCash Discrepancy = ON HAND GCash - ON POS GCash
  const discrepancyGcash = onHandGcash - onPosGcash;

  // 7. Remittance Cash = ON HAND Cash - Opening Cash
  const remittanceCash = onHandCash - openingCash;

  // 8. Remittance GCash = ON HAND GCash (full amount)
  const remittanceGcash = onHandGcash;

  return {
    onPosGross: roundToTwo(onPosGross),
    onPosNet: roundToTwo(onPosNet),
    onHandGross: roundToTwo(onHandGross),
    onHandNet: roundToTwo(onHandNet),
    discrepancy: roundToTwo(discrepancy),
    discrepancyCash: roundToTwo(discrepancyCash),
    discrepancyGcash: roundToTwo(discrepancyGcash),
    remittanceCash: roundToTwo(remittanceCash),
    remittanceGcash: roundToTwo(remittanceGcash),
    totalExpensesCashRegister: roundToTwo(totalExpensesCashRegister)
  };
};

/**
 * Round number to 2 decimal places
 * @param {Number} num - Number to round
 * @returns {Number} - Rounded number
 */
const roundToTwo = (num) => {
  return Math.round((num + Number.EPSILON) * 100) / 100;
};

/**
 * Validate log entry data
 * @param {Object} logData - The log entry data
 * @returns {Object} - { valid: boolean, errors: array }
 */
export const validateLogEntry = (logData) => {
  const errors = [];

  if (!logData.date) {
    errors.push('Date is required');
  }

  if (!logData.opening) {
    errors.push('Opening balances are required');
  } else {
    if (typeof logData.opening.cash !== 'number') {
      errors.push('Opening cash must be a number');
    }
    if (typeof logData.opening.petty !== 'number') {
      errors.push('Opening petty must be a number');
    }
    if (typeof logData.opening.changeFund !== 'number') {
      errors.push('Opening change fund must be a number');
    }
  }

  if (!logData.closing) {
    errors.push('Closing data is required');
  } else {
    // Staff should count these closing balances
    if (typeof logData.closing.petty !== 'number' || isNaN(logData.closing.petty)) {
      errors.push('Closing petty must be a number');
    }
    if (typeof logData.closing.changeFund !== 'number' || isNaN(logData.closing.changeFund)) {
      errors.push('Closing change fund must be a number');
    }
  }

  if (logData.expenses && Array.isArray(logData.expenses)) {
    logData.expenses.forEach((expense, index) => {
      if (!expense.name) {
        errors.push(`Expense ${index + 1}: Name is required`);
      }
      if (typeof expense.amount !== 'number' || expense.amount < 0) {
        errors.push(`Expense ${index + 1}: Amount must be a positive number`);
      }
      if (!['cashRegister', 'petty', 'changeFund', 'remittance'].includes(expense.deductedFrom)) {
        errors.push(`Expense ${index + 1}: Invalid deductedFrom value`);
      }
      if (expense.deductedFrom === 'remittance') {
        if (!expense.remittanceDate) {
          errors.push(`Expense ${index + 1}: Remittance date is required when deducted from Remittance`);
        } else {
          const date = new Date(expense.remittanceDate);
          if (isNaN(date.getTime())) {
            errors.push(`Expense ${index + 1}: Remittance date is invalid`);
          }
        }
      }
    });
  }

  return {
    valid: errors.length === 0,
    errors
  };
};

/**
 * Calculate total expenses by category
 * @param {Array} expenses - Array of expenses
 * @returns {Object} - Totals by category
 */
export const calculateExpensesByCategory = (expenses) => {
  if (!expenses || !Array.isArray(expenses)) {
    return {
      cashRegister: 0,
      petty: 0,
      changeFund: 0,
      total: 0
    };
  }

  const totals = {
    cashRegister: 0,
    petty: 0,
    changeFund: 0,
    total: 0
  };

  expenses.forEach((expense) => {
    const amount = expense.amount || 0;
    totals[expense.deductedFrom] += amount;
    totals.total += amount;
  });

  return {
    cashRegister: roundToTwo(totals.cashRegister),
    petty: roundToTwo(totals.petty),
    changeFund: roundToTwo(totals.changeFund),
    total: roundToTwo(totals.total)
  };
};

