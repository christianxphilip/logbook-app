import { formatWithCommas } from '../utils/formatNumber';
import { useMemo, useEffect } from 'react';

const ClosingForm = ({ values, onChange, openingCash, openingPetty, openingChangeFund, expenses, replenishment, onReplenishmentChange, isLocked = false }) => {
  const handleChange = (section, field, value) => {
    if (isLocked) return;
    const numValue = parseFloat(value) || 0;
    onChange({
      ...values,
      [section]: {
        ...values[section],
        [field]: numValue
      }
    });
  };

  const handleBlur = (section, field, value) => {
    if (isLocked) return;
    const numValue = parseFloat(value);
    if (!isNaN(numValue)) {
      onChange({
        ...values,
        [section]: {
          ...values[section],
          [field]: parseFloat(numValue.toFixed(2))
        }
      });
    }
  };

  // Calculate inline results
  const onPosGross = useMemo(() => {
    return (values.onPos?.cash || 0) + (values.onPos?.gcash || 0) + (values.onPos?.grab || 0);
  }, [values.onPos]);

  const onPosNet = useMemo(() => {
    return onPosGross - (openingCash || 0);
  }, [onPosGross, openingCash]);

  const onHandGross = useMemo(() => {
    return (values.onHand?.cash || 0) + (values.onHand?.gcash || 0) + (values.onHand?.grab || 0);
  }, [values.onHand]);

  const onHandNet = useMemo(() => {
    return onHandGross - (openingCash || 0);
  }, [onHandGross, openingCash]);

  // Auto-calculate closing petty and change fund based on expenses and replenishment
  useEffect(() => {
    if (!expenses) return;

    // Calculate total expenses by category
    const pettyExpenses = expenses
      .filter(exp => exp.deductedFrom === 'petty')
      .reduce((sum, exp) => sum + (exp.amount || 0), 0);

    const changeFundExpenses = expenses
      .filter(exp => exp.deductedFrom === 'changeFund')
      .reduce((sum, exp) => sum + (exp.amount || 0), 0);

    // Get replenishment amounts
    const pettyReplenishment = replenishment?.petty || 0;
    const changeFundReplenishment = replenishment?.changeFund || 0;

    // Auto-calculate closing balances: Opening - Expenses + Replenishment
    const calculatedPetty = (openingPetty || 0) - pettyExpenses + pettyReplenishment;
    const calculatedChangeFund = (openingChangeFund || 0) - changeFundExpenses + changeFundReplenishment;

    // Prefill only when not yet set by user (allow staff to override)
    const pettyUnset = values.petty === undefined || values.petty === null;
    const changeFundUnset = values.changeFund === undefined || values.changeFund === null;
    if (pettyUnset || changeFundUnset) {
      onChange({
        ...values,
        petty: pettyUnset ? calculatedPetty : values.petty,
        changeFund: changeFundUnset ? calculatedChangeFund : values.changeFund
      });
    }
  }, [expenses, openingPetty, openingChangeFund, replenishment]); // Note: intentionally not including values/onChange to avoid infinite loop

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-800">Closing</h2>
        {isLocked && (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-600">
            🔒 Lock opening balances to enable
          </span>
        )}
      </div>

      {isLocked && (
        <div className="mb-4 p-3 bg-gray-100 border border-gray-300 rounded-md">
          <p className="text-sm text-gray-600">
            Lock opening balances to enable closing data entry
          </p>
        </div>
      )}

      <div className="space-y-8">
        {/* Section 1: Balance */}
        <div className="border-t pt-4">
          <h3 className="text-lg font-medium text-gray-700 mb-4">1. Balance (ON POS vs ON HAND, Replenishment, etc.)</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* ON POS */}
            <div className="border-2 border-blue-200 rounded-lg p-4 bg-blue-50">
              <h3 className="font-semibold text-gray-800 mb-3 text-lg">ON POS</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Cash
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={values.onPos?.cash || ''}
                    onChange={(e) => handleChange('onPos', 'cash', e.target.value)}
                    onBlur={(e) => handleBlur('onPos', 'cash', e.target.value)}
                    disabled={isLocked}
                    className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${isLocked ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    GCash
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={values.onPos?.gcash || ''}
                    onChange={(e) => handleChange('onPos', 'gcash', e.target.value)}
                    onBlur={(e) => handleBlur('onPos', 'gcash', e.target.value)}
                    disabled={isLocked}
                    className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${isLocked ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Grab
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={values.onPos?.grab || ''}
                    onChange={(e) => handleChange('onPos', 'grab', e.target.value)}
                    onBlur={(e) => handleBlur('onPos', 'grab', e.target.value)}
                    disabled={isLocked}
                    className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${isLocked ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
                    placeholder="0.00"
                  />
                </div>

                {/* ON POS Calculations */}
                <div className="mt-4 pt-4 border-t-2 border-blue-300 bg-white rounded-md p-3">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium text-gray-700">Gross Total:</span>
                    <span className="font-bold text-blue-700">₱{formatWithCommas(onPosGross)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-gray-700">Net Total:</span>
                    <span className="font-bold text-blue-700">₱{formatWithCommas(onPosNet)}</span>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    (Gross - Opening Cash: ₱{formatWithCommas(openingCash || 0)})
                  </div>
                </div>
              </div>
            </div>

            {/* ON HAND */}
            <div className="border-2 border-green-200 rounded-lg p-4 bg-green-50">
              <h3 className="font-semibold text-gray-800 mb-3 text-lg">ON HAND</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Cash
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={values.onHand?.cash || ''}
                    onChange={(e) => handleChange('onHand', 'cash', e.target.value)}
                    onBlur={(e) => handleBlur('onHand', 'cash', e.target.value)}
                    disabled={isLocked}
                    className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${isLocked ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    GCash
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={values.onHand?.gcash || ''}
                    onChange={(e) => handleChange('onHand', 'gcash', e.target.value)}
                    onBlur={(e) => handleBlur('onHand', 'gcash', e.target.value)}
                    disabled={isLocked}
                    className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${isLocked ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Grab
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={values.onHand?.grab || ''}
                    onChange={(e) => handleChange('onHand', 'grab', e.target.value)}
                    onBlur={(e) => handleBlur('onHand', 'grab', e.target.value)}
                    disabled={isLocked}
                    className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${isLocked ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
                    placeholder="0.00"
                  />
                </div>

                {/* ON HAND Calculations */}
                <div className="mt-4 pt-4 border-t-2 border-green-300 bg-white rounded-md p-3">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium text-gray-700">Gross Total:</span>
                    <span className="font-bold text-green-700">₱{formatWithCommas(onHandGross)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-gray-700">Net Total:</span>
                    <span className="font-bold text-green-700">₱{formatWithCommas(onHandNet)}</span>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    (Gross - Opening Cash: ₱{formatWithCommas(openingCash || 0)})
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 space-y-8">
            {/* Replenishment Component inside Balance Section */}
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-md">
              <div className="mb-3">
                <h3 className="text-sm font-semibold text-gray-800">Replenishment</h3>
                <p className="text-xs text-gray-600 mt-1">
                  Add money back to Petty or Change Fund if replenished during the day
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Petty Replenishment
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={replenishment?.petty || ''}
                    onChange={(e) => {
                      const numValue = parseFloat(e.target.value) || 0;
                      if (onReplenishmentChange) {
                        onReplenishmentChange({
                          ...replenishment,
                          petty: numValue
                        });
                      }
                    }}
                    onBlur={(e) => {
                      const numValue = parseFloat(e.target.value);
                      if (!isNaN(numValue) && onReplenishmentChange) {
                        onReplenishmentChange({
                          ...replenishment,
                          petty: parseFloat(numValue.toFixed(2))
                        });
                      }
                    }}
                    disabled={isLocked}
                    className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${isLocked ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
                    placeholder="0.00"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Amount added back to petty fund
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Change Fund Replenishment
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={replenishment?.changeFund || ''}
                    onChange={(e) => {
                      const numValue = parseFloat(e.target.value) || 0;
                      if (onReplenishmentChange) {
                        onReplenishmentChange({
                          ...replenishment,
                          changeFund: numValue
                        });
                      }
                    }}
                    onBlur={(e) => {
                      const numValue = parseFloat(e.target.value);
                      if (!isNaN(numValue) && onReplenishmentChange) {
                        onReplenishmentChange({
                          ...replenishment,
                          changeFund: parseFloat(numValue.toFixed(2))
                        });
                      }
                    }}
                    disabled={isLocked}
                    className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${isLocked ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
                    placeholder="0.00"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Amount added back to change fund
                  </p>
                </div>
              </div>

              {/* Replenishment Summary */}
              {((replenishment?.petty || 0) > 0 || (replenishment?.changeFund || 0) > 0) && (
                <div className="mt-3 p-2 bg-white border border-blue-300 rounded-md">
                  <div className="text-xs text-gray-700 space-y-1">
                    {(replenishment?.petty || 0) > 0 && (
                      <div>Petty: +₱{formatWithCommas(replenishment.petty)}</div>
                    )}
                    {(replenishment?.changeFund || 0) > 0 && (
                      <div>Change Fund: +₱{formatWithCommas(replenishment.changeFund)}</div>
                    )}
                    <div className="pt-1 border-t border-blue-200 font-medium">
                      Total Replenished: ₱{formatWithCommas((replenishment?.petty || 0) + (replenishment?.changeFund || 0))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Closing Petty and Change Fund - Staff counted (prefilled) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Closing Petty
                  <span className="text-xs text-blue-600 ml-2">(Staff count required)</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={values.petty ?? ''}
                  onChange={(e) => {
                    const raw = e.target.value;
                    onChange({
                      ...values,
                      petty: raw === '' ? '' : (parseFloat(raw) || 0)
                    });
                  }}
                  onBlur={(e) => {
                    const numValue = parseFloat(e.target.value);
                    if (!isNaN(numValue)) {
                      onChange({
                        ...values,
                        petty: parseFloat(numValue.toFixed(2))
                      });
                    } else {
                      onChange({
                        ...values,
                        petty: 0
                      });
                    }
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  placeholder="0.00"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Opening (₱{formatWithCommas(openingPetty || 0)}) - Expenses + Replenishment
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Closing Change Fund
                  <span className="text-xs text-blue-600 ml-2">(Staff count required)</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={values.changeFund ?? ''}
                  onChange={(e) => {
                    const raw = e.target.value;
                    onChange({
                      ...values,
                      changeFund: raw === '' ? '' : (parseFloat(raw) || 0)
                    });
                  }}
                  onBlur={(e) => {
                    const numValue = parseFloat(e.target.value);
                    if (!isNaN(numValue)) {
                      onChange({
                        ...values,
                        changeFund: parseFloat(numValue.toFixed(2))
                      });
                    } else {
                      onChange({
                        ...values,
                        changeFund: 0
                      });
                    }
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  placeholder="0.00"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Opening (₱{formatWithCommas(openingChangeFund || 0)}) - Expenses + Replenishment
                </p>
              </div>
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

export default ClosingForm;

