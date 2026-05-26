import { createPortal } from 'react-dom';
import { useState, useEffect } from 'react';

const ChecklistModal = ({ 
  isOpen, 
  onClose, 
  type, // 'opening' or 'closing'
  checklist, // { items: [], turnover: '', justification: '', completedAt: null }
  onChange,
  readOnly = false
}) => {
  const [localChecklist, setLocalChecklist] = useState(checklist);

  useEffect(() => {
    setLocalChecklist(checklist);
  }, [checklist]);

  if (!isOpen) return null;

  const handleToggleItem = (index) => {
    if (readOnly) return;

    const newItems = [...localChecklist.items];
    newItems[index] = {
      ...newItems[index],
      completed: !newItems[index].completed,
      completedAt: !newItems[index].completed ? new Date().toISOString() : null
    };

    const updated = {
      ...localChecklist,
      items: newItems
    };

    setLocalChecklist(updated);
    onChange(updated);
  };

  const handleTurnoverChange = (e) => {
    if (readOnly) return;

    const updated = {
      ...localChecklist,
      turnover: e.target.value
    };

    setLocalChecklist(updated);
    onChange(updated);
  };

  const handleJustificationChange = (e) => {
    if (readOnly) return;

    const updated = {
      ...localChecklist,
      justification: e.target.value
    };

    setLocalChecklist(updated);
    onChange(updated);
  };

  const completedCount = localChecklist?.items?.filter(item => item.completed).length || 0;
  const totalCount = localChecklist?.items?.length || 0;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
  const incompleteCount = totalCount - completedCount;

  // Group items by category
  const itemsByCategory = {
    bar: localChecklist?.items?.filter(item => item.category === 'bar') || [],
    kitchen: localChecklist?.items?.filter(item => item.category === 'kitchen') || [],
    shared: localChecklist?.items?.filter(item => item.category === 'shared' || !item.category) || []
  };

  const categoryLabels = {
    bar: '🍺 Bar',
    kitchen: '🍳 Kitchen',
    shared: '🤝 Shared'
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900">
              {type === 'opening' ? '🌅' : '🌙'} {type === 'opening' ? 'Opening' : 'Closing'} Checklist
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-gray-700">Progress</span>
              <span className="text-gray-600">{completedCount} of {totalCount} completed</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className={`h-3 rounded-full transition-all duration-300 ${
                  progress === 100 ? 'bg-green-500' : 'bg-blue-500'
                }`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

            {/* Checklist Items - Grouped by Category */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-6">
                {['bar', 'kitchen', 'shared'].map((category) => {
                  const categoryItems = itemsByCategory[category];
                  if (categoryItems.length === 0) return null;

                  return (
                    <div key={category} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                      <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                        {categoryLabels[category]}
                        <span className="text-sm font-normal text-gray-500">
                          ({categoryItems.filter(i => i.completed).length}/{categoryItems.length})
                        </span>
                      </h3>
                      <div className="space-y-3">
                        {categoryItems.map((item, itemIndex) => {
                          // Find the actual index in the full items array
                          const actualIndex = localChecklist.items.findIndex(
                            (i, idx) => i === item || (i.task === item.task && (i.category === category || (!i.category && category === 'shared')))
                          );
                          const finalIndex = actualIndex >= 0 ? actualIndex : itemIndex;

                          return (
                            <div
                              key={`${category}-${itemIndex}`}
                              onClick={() => handleToggleItem(finalIndex)}
                              className={`flex items-start p-4 rounded-lg border-2 transition-all ${
                                item.completed
                                  ? 'bg-green-50 border-green-300'
                                  : 'bg-white border-gray-200 hover:border-blue-300'
                              } ${readOnly ? '' : 'cursor-pointer'}`}
                            >
                              <div className="flex-shrink-0 mt-1">
                                <div
                                  className={`w-6 h-6 rounded flex items-center justify-center border-2 transition-all ${
                                    item.completed
                                      ? 'bg-green-500 border-green-500'
                                      : 'bg-white border-gray-300'
                                  }`}
                                >
                                  {item.completed && (
                                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                    </svg>
                                  )}
                                </div>
                              </div>
                              <div className="ml-3 flex-1">
                                <p className={`text-sm font-medium ${item.completed ? 'text-green-900 line-through' : 'text-gray-900'}`}>
                                  {item.task}
                                </p>
                                {item.completed && item.completedAt && (
                                  <p className="text-xs text-green-600 mt-1">
                                    Completed at {new Date(item.completedAt).toLocaleTimeString()}
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

          {/* Justification for Incomplete Items */}
          {incompleteCount > 0 && (
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <span className="flex items-center">
                  <svg className="w-4 h-4 mr-1 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  Justification for Incomplete Items ({incompleteCount} pending)
                </span>
              </label>
              <textarea
                value={localChecklist?.justification || ''}
                onChange={handleJustificationChange}
                readOnly={readOnly}
                rows={3}
                className="w-full px-3 py-2 border border-yellow-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500 resize-none bg-yellow-50"
                placeholder="Explain why some tasks were not completed..."
              />
              <p className="text-xs text-yellow-700 mt-1">
                Required: Please provide justification for any incomplete tasks
              </p>
            </div>
          )}

          {/* Turnover Notes Section */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Turnover Notes
            </label>
            <textarea
              value={localChecklist?.turnover || ''}
              onChange={handleTurnoverChange}
              readOnly={readOnly}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              placeholder="Add any important notes or information for the next shift..."
            />
            <p className="text-xs text-gray-500 mt-1">
              These notes will be visible to the next shift
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              {progress === 100 ? (
                <span className="flex items-center text-green-600 font-medium">
                  <svg className="w-5 h-5 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  All tasks completed!
                </span>
              ) : (
                <span>{totalCount - completedCount} task{totalCount - completedCount !== 1 ? 's' : ''} remaining</span>
              )}
            </div>
            <button
              onClick={onClose}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ChecklistModal;

