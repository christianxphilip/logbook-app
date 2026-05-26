const OpeningBalanceForm = ({ values, onChange, isLocked = false }) => {
  const handleChange = (field, value) => {
    if (isLocked) return;
    const numValue = parseFloat(value) || 0;
    onChange({
      ...values,
      [field]: numValue
    });
  };

  const handleBlur = (field, value) => {
    if (isLocked) return;
    const numValue = parseFloat(value);
    if (!isNaN(numValue)) {
      onChange({
        ...values,
        [field]: parseFloat(numValue.toFixed(2))
      });
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-800">Opening Balance</h2>
        {isLocked && (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
            <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
            </svg>
            Locked
          </span>
        )}
      </div>

      <div className="space-y-6">
        {/* Section 1: Balance */}
        <div className="border-t pt-4">
          <h3 className="text-lg font-medium text-gray-700 mb-4">1. Balance (Cash, Petty, Change Fund)</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Opening Cash
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={values.cash || ''}
                onChange={(e) => handleChange('cash', e.target.value)}
                onBlur={(e) => handleBlur('cash', e.target.value)}
                disabled={isLocked}
                className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${isLocked ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Opening Petty
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={values.petty || ''}
                onChange={(e) => handleChange('petty', e.target.value)}
                onBlur={(e) => handleBlur('petty', e.target.value)}
                disabled={isLocked}
                className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${isLocked ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Opening Change Fund
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={values.changeFund || ''}
                onChange={(e) => handleChange('changeFund', e.target.value)}
                onBlur={(e) => handleBlur('changeFund', e.target.value)}
                disabled={isLocked}
                className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${isLocked ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                placeholder="0.00"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Inventory */}
        <div className="border-t pt-4">
          <h3 className="text-lg font-medium text-gray-700 mb-4">2. Inventory</h3>
          {!values.inventory || values.inventory.length === 0 ? (
            <p className="text-gray-500 italic">No inventory items to count.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Item Name</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Unit</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Count</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {values.inventory.map((item, index) => (
                    <tr key={item.item || index}>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{item.itemName}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{item.unit}</td>
                      <td className="px-4 py-2 whitespace-nowrap">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={item.count || ''}
                          onChange={(e) => {
                            if (isLocked) return;
                            const newInventory = [...values.inventory];
                            newInventory[index] = { ...newInventory[index], count: parseFloat(e.target.value) || 0 };
                            onChange({ ...values, inventory: newInventory });
                          }}
                          disabled={isLocked}
                          className={`w-24 px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 ${isLocked ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                          placeholder="0"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OpeningBalanceForm;

