import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  getChecklistTemplates,
  createChecklistTemplate,
  updateChecklistTemplate,
  deleteChecklistTemplate,
  reorderChecklistTemplates
} from '../services/checklistService';

const ChecklistManagement = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState('opening'); // 'opening' or 'closing'
  const [templates, setTemplates] = useState({
    opening: [],
    closing: []
  });
  const [editingId, setEditingId] = useState(null);
  const [editingTask, setEditingTask] = useState('');
  const [editingCategory, setEditingCategory] = useState('shared');
  const [newTask, setNewTask] = useState('');
  const [newCategory, setNewCategory] = useState('shared');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadTemplates();
  }, [user, navigate]);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      const [openingResponse, closingResponse] = await Promise.all([
        getChecklistTemplates('opening'),
        getChecklistTemplates('closing')
      ]);
      
      setTemplates({
        opening: openingResponse.data || [],
        closing: closingResponse.data || []
      });
    } catch (err) {
      setError('Failed to load checklist templates');
    } finally {
      setLoading(false);
    }
  };

  const handleAddTask = async () => {
    if (!newTask.trim()) {
      setError('Task cannot be empty');
      return;
    }

    try {
      setError('');
      setSuccess('');
      const maxOrder = Math.max(...templates[activeTab].map(t => t.order), -1);
      
      await createChecklistTemplate({
        type: activeTab,
        category: newCategory,
        task: newTask.trim(),
        order: maxOrder + 1
      });

      setSuccess('Task added successfully!');
      setNewTask('');
      loadTemplates();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add task');
    }
  };

  const handleUpdateTask = async (id) => {
    if (!editingTask.trim()) {
      setError('Task cannot be empty');
      return;
    }

    try {
      setError('');
      setSuccess('');
      await updateChecklistTemplate(id, { task: editingTask.trim(), category: editingCategory });
      setSuccess('Task updated successfully!');
      setEditingId(null);
      setEditingTask('');
      loadTemplates();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update task');
    }
  };

  const handleDeleteTask = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return;
    }

    try {
      setError('');
      setSuccess('');
      await deleteChecklistTemplate(id);
      setSuccess('Task deleted successfully!');
      loadTemplates();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete task');
    }
  };

  const handleToggleActive = async (id, currentActive) => {
    try {
      setError('');
      await updateChecklistTemplate(id, { active: !currentActive });
      loadTemplates();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update task');
    }
  };

  const handleMoveUp = async (index) => {
    if (index === 0) return;
    
    const items = [...templates[activeTab]];
    const item = items[index];
    const prevItem = items[index - 1];
    
    try {
      await reorderChecklistTemplates([
        { id: item._id, order: prevItem.order },
        { id: prevItem._id, order: item.order }
      ]);
      loadTemplates();
    } catch (err) {
      setError('Failed to reorder tasks');
    }
  };

  const handleMoveDown = async (index) => {
    const items = templates[activeTab];
    if (index === items.length - 1) return;
    
    const item = items[index];
    const nextItem = items[index + 1];
    
    try {
      await reorderChecklistTemplates([
        { id: item._id, order: nextItem.order },
        { id: nextItem._id, order: item.order }
      ]);
      loadTemplates();
    } catch (err) {
      setError('Failed to reorder tasks');
    }
  };

  const currentTemplates = templates[activeTab];

  if (loading && currentTemplates.length === 0) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Checklist Management</h1>
        <p className="mt-1 text-sm text-gray-600">
          Manage opening and closing checklist tasks
        </p>
      </div>

      {/* Messages */}
      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
          {success}
        </div>
      )}

      {/* Tabs */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('opening')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'opening'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              🌅 Opening Checklist ({templates.opening.length})
            </button>
            <button
              onClick={() => setActiveTab('closing')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'closing'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              🌙 Closing Checklist ({templates.closing.length})
            </button>
          </nav>
        </div>
      </div>

      {/* Add New Task */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Add New Task</h2>
        <div className="flex gap-3">
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="bar">🍺 Bar</option>
            <option value="kitchen">🍳 Kitchen</option>
            <option value="shared">🤝 Shared</option>
          </select>
          <input
            type="text"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAddTask()}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter task description..."
          />
          <button
            onClick={handleAddTask}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium"
          >
            Add Task
          </button>
        </div>
      </div>

      {/* Tasks List */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            {activeTab === 'opening' ? 'Opening' : 'Closing'} Tasks
          </h2>
          
          {currentTemplates.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No tasks yet. Add your first task above!
            </div>
          ) : (
            <div className="space-y-2">
              {currentTemplates.map((template, index) => (
                <div
                  key={template._id}
                  className={`flex items-center gap-3 p-4 rounded-lg border-2 transition-all ${
                    template.active
                      ? 'bg-white border-gray-200'
                      : 'bg-gray-50 border-gray-300 opacity-60'
                  }`}
                >
                  {/* Order Number */}
                  <div className="flex-shrink-0 w-8 text-center font-semibold text-gray-500">
                    {index + 1}
                  </div>

                  {/* Move Buttons */}
                  <div className="flex flex-col gap-1">
                    <button
                      onClick={() => handleMoveUp(index)}
                      disabled={index === 0}
                      className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleMoveDown(index)}
                      disabled={index === currentTemplates.length - 1}
                      className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>

                  {/* Task Text */}
                  <div className="flex-1">
                    {editingId === template._id ? (
                      <div className="flex gap-2">
                        <select
                          value={editingCategory}
                          onChange={(e) => setEditingCategory(e.target.value)}
                          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="bar">🍺 Bar</option>
                          <option value="kitchen">🍳 Kitchen</option>
                          <option value="shared">🤝 Shared</option>
                        </select>
                        <input
                          type="text"
                          value={editingTask}
                          onChange={(e) => setEditingTask(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && handleUpdateTask(template._id)}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          autoFocus
                        />
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          template.category === 'bar' ? 'bg-blue-100 text-blue-800' :
                          template.category === 'kitchen' ? 'bg-orange-100 text-orange-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {template.category === 'bar' ? '🍺 Bar' :
                           template.category === 'kitchen' ? '🍳 Kitchen' :
                           '🤝 Shared'}
                        </span>
                        <p className={`text-sm font-medium ${template.active ? 'text-gray-900' : 'text-gray-500'}`}>
                          {template.task}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Status Badge */}
                  <div className="flex-shrink-0">
                    {template.active ? (
                      <span className="px-2 py-1 text-xs font-medium text-green-800 bg-green-100 rounded-full">
                        Active
                      </span>
                    ) : (
                      <span className="px-2 py-1 text-xs font-medium text-gray-600 bg-gray-200 rounded-full">
                        Inactive
                      </span>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2">
                    {editingId === template._id ? (
                      <>
                        <button
                          onClick={() => handleUpdateTask(template._id)}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-md"
                          title="Save"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </button>
                        <button
                          onClick={() => {
                            setEditingId(null);
                            setEditingTask('');
                          }}
                          className="p-2 text-gray-600 hover:bg-gray-50 rounded-md"
                          title="Cancel"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => {
                            setEditingId(template._id);
                            setEditingTask(template.task);
                            setEditingCategory(template.category || 'shared');
                          }}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-md"
                          title="Edit"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleToggleActive(template._id, template.active)}
                          className={`p-2 rounded-md ${
                            template.active
                              ? 'text-yellow-600 hover:bg-yellow-50'
                              : 'text-green-600 hover:bg-green-50'
                          }`}
                          title={template.active ? 'Deactivate' : 'Activate'}
                        >
                          {template.active ? (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                            </svg>
                          ) : (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          )}
                        </button>
                        <button
                          onClick={() => handleDeleteTask(template._id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-md"
                          title="Delete"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Back Button */}
      <div className="mt-6">
        <button
          onClick={() => navigate('/dashboard')}
          className="px-6 py-2 bg-gray-500 hover:bg-gray-600 text-white font-semibold rounded-md transition-colors"
        >
          ← Back to Dashboard
        </button>
      </div>
    </div>
  );
};

export default ChecklistManagement;

