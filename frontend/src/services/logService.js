import api from './api';

/**
 * Get all logs
 */
export const getLogs = async (params = {}) => {
  const response = await api.get('/logs', { params });
  return response.data;
};

/**
 * Get single log by ID
 */
export const getLogById = async (id) => {
  const response = await api.get(`/logs/${id}`);
  return response.data;
};

/**
 * Get the latest log entry
 */
export const getLatestLog = async () => {
  const response = await api.get('/logs?page=1&limit=1');
  return response.data;
};

/**
 * Create a new log entry
 */
export const createLog = async (logData) => {
  const response = await api.post('/logs', logData);
  return response.data;
};

/**
 * Update a log entry
 */
export const updateLog = async (id, logData) => {
  const response = await api.put(`/logs/${id}`, logData);
  return response.data;
};

/**
 * Delete a log entry
 */
export const deleteLog = async (id) => {
  const response = await api.delete(`/logs/${id}`);
  return response.data;
};

/**
 * Acknowledge remittance receipt
 */
export const acknowledgeRemittance = async (id, payload) => {
  const response = await api.put(`/logs/${id}/remittance/acknowledge`, payload);
  return response.data;
};

/**
 * Bulk acknowledge remittance receipt
 */
export const acknowledgeRemittanceBulk = async (ids, payload) => {
  const response = await api.put('/logs/remittance/acknowledge-bulk', {
    ids,
    ...payload
  });
  return response.data;
};

/**
 * Get dashboard statistics
 */
export const getDashboardStats = async () => {
  const response = await api.get('/dashboard/stats');
  return response.data;
};

/**
 * Get summary for date range
 */
export const getSummary = async (startDate, endDate) => {
  const response = await api.get('/dashboard/summary', {
    params: { startDate, endDate }
  });
  return response.data;
};

/**
 * Lock opening balances
 */
export const lockOpening = async (id, lockedBy = 'staff') => {
  const response = await api.put(`/logs/${id}/opening/lock`, { lockedBy });
  return response.data;
};

/**
 * Unlock opening balances - requires justification
 */
export const unlockOpening = async (id, justification, unlockedBy) => {
  const response = await api.put(`/logs/${id}/opening/unlock`, { justification, unlockedBy });
  return response.data;
};

/**
 * Get all justifications (unlock and checklist) for admin review
 */
export const getJustifications = async () => {
  const response = await api.get('/dashboard/justifications');
  return response.data;
};

