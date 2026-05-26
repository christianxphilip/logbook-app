import api from './api';

export const getChecklistTemplates = async (type) => {
  const params = type ? { type } : {};
  const response = await api.get('/checklist-templates', { params });
  return response.data;
};

export const createChecklistTemplate = async (data) => {
  const response = await api.post('/checklist-templates', data);
  return response.data;
};

export const updateChecklistTemplate = async (id, data) => {
  const response = await api.put(`/checklist-templates/${id}`, data);
  return response.data;
};

export const deleteChecklistTemplate = async (id) => {
  const response = await api.delete(`/checklist-templates/${id}`);
  return response.data;
};

export const reorderChecklistTemplates = async (items) => {
  const response = await api.post('/checklist-templates/reorder', { items });
  return response.data;
};

