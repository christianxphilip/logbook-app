import { useState, useEffect } from 'react';
import { getAllInventory, createInventoryItem, updateInventoryItem, deleteInventoryItem } from '../services/inventoryService';

const InventoryManagement = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isEditing, setIsEditing] = useState(null);
    const [newItem, setNewItem] = useState({ name: '', unit: '' });

    useEffect(() => {
        fetchItems();
    }, []);

    const fetchItems = async () => {
        try {
            setLoading(true);
            const response = await getAllInventory();
            if (response.success) {
                setItems(response.data);
            }
        } catch (err) {
            setError('Failed to fetch inventory items');
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = async (e) => {
        e.preventDefault();
        if (!newItem.name || !newItem.unit) return;

        try {
            const response = await createInventoryItem(newItem);
            if (response.success) {
                setSuccess('Item added successfully');
                setNewItem({ name: '', unit: '' });
                fetchItems();
                setTimeout(() => setSuccess(''), 3000);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to add item');
            setTimeout(() => setError(''), 3000);
        }
    };

    const handleUpdate = async (id, data) => {
        try {
            const response = await updateInventoryItem(id, data);
            if (response.success) {
                setSuccess('Item updated successfully');
                setIsEditing(null);
                fetchItems();
                setTimeout(() => setSuccess(''), 3000);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update item');
            setTimeout(() => setError(''), 3000);
        }
    };

    const handleDeactivate = async (id) => {
        if (!window.confirm('Are you sure you want to deactivate this item?')) return;
        try {
            const response = await deleteInventoryItem(id);
            if (response.success) {
                setSuccess('Item deactivated');
                fetchItems();
                setTimeout(() => setSuccess(''), 3000);
            }
        } catch (err) {
            setError('Failed to deactivate item');
            setTimeout(() => setError(''), 3000);
        }
    };

    if (loading) return <div className="text-center p-8">Loading...</div>;

    return (
        <div className="max-w-4xl mx-auto p-6">
            <h1 className="text-3xl font-bold mb-6">Inventory Management</h1>

            {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}
            {success && <div className="bg-green-100 text-green-700 p-3 rounded mb-4">{success}</div>}

            <div className="bg-white p-6 rounded-lg shadow-md mb-8">
                <h2 className="text-xl font-semibold mb-4">Add New Item</h2>
                <form onSubmit={handleAdd} className="flex gap-4">
                    <input
                        type="text"
                        placeholder="Item Name (e.g. Beans)"
                        className="flex-1 p-2 border rounded"
                        value={newItem.name}
                        onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                        required
                    />
                    <input
                        type="text"
                        placeholder="Unit (e.g. g, pcs)"
                        className="w-32 p-2 border rounded"
                        value={newItem.unit}
                        onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
                        required
                    />
                    <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
                        Add
                    </button>
                </form>
            </div>

            <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="p-4 border-bottom">Name</th>
                            <th className="p-4 border-bottom">Unit</th>
                            <th className="p-4 border-bottom">Status</th>
                            <th className="p-4 border-bottom text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map(item => (
                            <tr key={item._id} className="border-t">
                                <td className="p-4">
                                    {isEditing === item._id ? (
                                        <input
                                            type="text"
                                            className="p-1 border rounded w-full"
                                            defaultValue={item.name}
                                            onBlur={(e) => handleUpdate(item._id, { name: e.target.value })}
                                            autoFocus
                                        />
                                    ) : (
                                        <span onClick={() => setIsEditing(item._id)} className="cursor-pointer hover:underline">
                                            {item.name}
                                        </span>
                                    )}
                                </td>
                                <td className="p-4">
                                    {isEditing === item._id ? (
                                        <input
                                            type="text"
                                            className="p-1 border rounded w-full"
                                            defaultValue={item.unit}
                                            onBlur={(e) => handleUpdate(item._id, { unit: e.target.value })}
                                        />
                                    ) : (
                                        item.unit
                                    )}
                                </td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded text-xs ${item.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                        {item.active ? 'Active' : 'Inactive'}
                                    </span>
                                </td>
                                <td className="p-4 text-right">
                                    <button
                                        onClick={() => handleUpdate(item._id, { active: !item.active })}
                                        className="text-blue-600 hover:text-blue-800 mr-4"
                                    >
                                        {item.active ? 'Deactivate' : 'Activate'}
                                    </button>
                                    {isEditing === item._id ? (
                                        <button onClick={() => setIsEditing(null)} className="text-gray-600">Cancel</button>
                                    ) : (
                                        <button onClick={() => setIsEditing(item._id)} className="text-gray-600">Edit</button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default InventoryManagement;
