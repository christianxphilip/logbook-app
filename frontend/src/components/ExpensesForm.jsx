import { useState } from 'react';
import { formatWithCommas } from '../utils/formatNumber';
import ExpenseModal from './ExpenseModal';

const ExpensesForm = ({ expenses, onChange, isLocked = false }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const addExpense = (newExpense) => {
    onChange([...expenses, newExpense]);
  };

  const removeExpense = (index) => {
    if (window.confirm('Are you sure you want to remove this expense?')) {
      onChange(expenses.filter((_, i) => i !== index));
    }
  };

  const getDeductedFromLabel = (value) => {
    switch (value) {
      case 'cashRegister':
        return 'Cash Register';
      case 'petty':
        return 'Petty';
      case 'changeFund':
        return 'Change Fund';
      case 'remittance':
        return 'Remittance';
      default:
        return value;
    }
  };

  // Calculate totals by category
  const totals = expenses.reduce(
    (acc, expense) => {
      acc[expense.deductedFrom] = (acc[expense.deductedFrom] || 0) + expense.amount;
      acc.total += expense.amount;
      return acc;
    },
    { cashRegister: 0, petty: 0, changeFund: 0, remittance: 0, total: 0 }
  );

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-800">Expenses</h2>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          disabled={isLocked}
          className={`bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${isLocked ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <span className="text-lg">+</span> Add Expense
        </button>
      </div>

      {isLocked && (
        <div className="mb-4 p-3 bg-gray-100 border border-gray-300 rounded-md">
          <p className="text-sm text-gray-600">
            🔒 Lock opening balances to enable expenses
          </p>
        </div>
      )}

      {expenses.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <p className="mb-2">No expenses added yet.</p>
          <p className="text-sm">Click "Add Expense" to start tracking expenses.</p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Deducted From
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Remittance Date
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Remarks
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {expenses.map((expense, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {expense.name}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900 text-right font-medium">
                      ₱{formatWithCommas(expense.amount)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          expense.deductedFrom === 'cashRegister'
                            ? 'bg-blue-100 text-blue-800'
                            : expense.deductedFrom === 'petty'
                            ? 'bg-purple-100 text-purple-800'
                            : expense.deductedFrom === 'changeFund'
                            ? 'bg-orange-100 text-orange-800'
                            : 'bg-teal-100 text-teal-800'
                        }`}
                      >
                        {getDeductedFromLabel(expense.deductedFrom)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {expense.deductedFrom === 'remittance'
                        ? (expense.remittanceDate
                          ? new Date(expense.remittanceDate).toLocaleDateString()
                          : '-')
                        : '-'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {expense.remarks || '-'}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        type="button"
                        onClick={() => removeExpense(index)}
                        className="text-red-600 hover:text-red-800 text-sm font-medium"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Summary */}
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-blue-50 p-3 rounded">
                <p className="text-xs text-blue-600 font-medium">Cash Register</p>
                <p className="text-lg font-bold text-blue-700">
                  ₱{formatWithCommas(totals.cashRegister)}
                </p>
              </div>
              <div className="bg-purple-50 p-3 rounded">
                <p className="text-xs text-purple-600 font-medium">Petty</p>
                <p className="text-lg font-bold text-purple-700">
                  ₱{formatWithCommas(totals.petty)}
                </p>
              </div>
              <div className="bg-orange-50 p-3 rounded">
                <p className="text-xs text-orange-600 font-medium">Change Fund</p>
                <p className="text-lg font-bold text-orange-700">
                  ₱{formatWithCommas(totals.changeFund)}
                </p>
              </div>
              <div className="bg-teal-50 p-3 rounded">
                <p className="text-xs text-teal-600 font-medium">Remittance</p>
                <p className="text-lg font-bold text-teal-700">
                  ₱{formatWithCommas(totals.remittance)}
                </p>
              </div>
              <div className="bg-gray-100 p-3 rounded">
                <p className="text-xs text-gray-600 font-medium">Total</p>
                <p className="text-lg font-bold text-gray-800">
                  ₱{formatWithCommas(totals.total)}
                </p>
              </div>
            </div>
          </div>
        </>
      )}

      <ExpenseModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={addExpense}
      />
    </div>
  );
};

export default ExpensesForm;

