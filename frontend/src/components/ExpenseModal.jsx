import { useState } from 'react';
import { createPortal } from 'react-dom';

const ExpenseModal = ({ isOpen, onClose, onAdd }) => {
  const [expense, setExpense] = useState({
    name: '',
    amount: '',
    deductedFrom: 'cashRegister',
    remittanceDate: '',
    remarks: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Validate amount
    const amount = parseFloat(expense.amount) || 0;
    if (amount <= 0) {
      alert('Please enter a valid amount greater than 0');
      return;
    }
    
    // Validate name
    if (!expense.name.trim()) {
      alert('Please enter an expense name');
      return;
    }
    
    onAdd({
      ...expense,
      name: expense.name.trim(),
      amount: amount
    });
    
    // Reset form
    setExpense({
      name: '',
      amount: '',
      deductedFrom: 'cashRegister',
      remittanceDate: '',
      remarks: ''
    });
    onClose();
  };

  const handleAmountBlur = (e) => {
    const value = parseFloat(e.target.value);
    if (!isNaN(value) && value > 0) {
      setExpense({ ...expense, amount: value.toFixed(2) });
    }
  };

  if (!isOpen) return null;

  const modalContent = (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
         onClick={(e) => {
           // Close modal if clicking on backdrop
           if (e.target === e.currentTarget) {
             onClose();
           }
         }}
    >
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Add Expense</h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Expense Name *
            </label>
            <input
              type="text"
              required
              value={expense.name}
              onChange={(e) => setExpense({ ...expense, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., Office Supplies"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Amount *
            </label>
            <input
              type="number"
              required
              step="0.01"
              min="0.01"
              value={expense.amount}
              onChange={(e) => setExpense({ ...expense, amount: e.target.value })}
              onBlur={handleAmountBlur}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Deducted From *
            </label>
            <select
              value={expense.deductedFrom}
              onChange={(e) => setExpense({ ...expense, deductedFrom: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="cashRegister">Cash Register</option>
              <option value="petty">Petty</option>
              <option value="changeFund">Change Fund</option>
              <option value="remittance">Remittance</option>
            </select>
          </div>

          {expense.deductedFrom === 'remittance' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Remittance Date *
              </label>
              <input
                type="date"
                required
                value={expense.remittanceDate}
                onChange={(e) => setExpense({ ...expense, remittanceDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Remarks (Optional)
            </label>
            <textarea
              value={expense.remarks}
              onChange={(e) => setExpense({ ...expense, remarks: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Additional notes"
              rows="2"
            />
          </div>

          <div className="flex gap-3 mt-6">
            <button
              type="submit"
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-md font-medium transition-colors"
            >
              Add Expense
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-500 hover:bg-gray-600 text-white py-2 px-4 rounded-md font-medium transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  // Render modal outside the main DOM tree using Portal
  return createPortal(modalContent, document.body);
};

export default ExpenseModal;

