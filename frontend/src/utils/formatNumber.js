/**
 * Format number with 2 decimal places
 */
export const formatCurrency = (num) => {
  if (num === null || num === undefined || isNaN(num)) {
    return '0.00';
  }
  return Number(num).toFixed(2);
};

/**
 * Format number with commas
 */
export const formatWithCommas = (num) => {
  if (num === null || num === undefined || isNaN(num)) {
    return '0.00';
  }
  return Number(num).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};

/**
 * Format date to YYYY-MM-DD
 */
export const formatDateForInput = (date) => {
  if (!date) return '';
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Format date to readable string
 */
export const formatDateDisplay = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

