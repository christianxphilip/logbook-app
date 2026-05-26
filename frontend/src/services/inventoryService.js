import api from './api';

const API_URL = '/inventory';

// Get active items
export const getActiveInventory = async () => {
    const response = await api.get(API_URL);
    return response.data;
};

// Get all items (Admin)
export const getAllInventory = async () => {
    const response = await api.get(`${API_URL}/admin`);
    return response.data;
};

// Create item (Admin)
export const createInventoryItem = async (itemData) => {
    const response = await api.post(API_URL, itemData);
    return response.data;
};

// Update item (Admin)
export const updateInventoryItem = async (id, itemData) => {
    const response = await api.put(`${API_URL}/${id}`, itemData);
    return response.data;
};

// Delete/Deactivate item (Admin)
export const deleteInventoryItem = async (id) => {
    const response = await api.delete(`${API_URL}/${id}`);
    return response.data;
};
