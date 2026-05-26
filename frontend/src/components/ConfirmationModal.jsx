import { createPortal } from 'react-dom';
import { formatWithCommas } from '../utils/formatNumber';

const ConfirmationModal = ({ isOpen, onClose, onConfirm, data, isLoading }) => {
  if (!isOpen) return null;

  const { 
    discrepancy, 
    onPosNet, 
    onHandNet, 
    totalExpenses, 
    isEdit,
    openingIncomplete,
    closingIncomplete
  } = data;

  // Determine status
  const isBalanced = Math.abs(discrepancy) < 0.01; // Consider balanced if within 1 cent
  const isShortage = discrepancy < -0.01;
  const isSurplus = discrepancy > 0.01;
  const hasChecklistWarnings = openingIncomplete > 0 || closingIncomplete > 0;

  const modalContent = (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isLoading) {
          onClose();
        }
      }}
    >
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4 shadow-xl">
        <h3 className="text-2xl font-bold text-gray-900 mb-4">
          {isEdit ? 'Update Log Entry' : 'Confirm Log Entry'}
        </h3>
        
        {/* Summary */}
        <div className="space-y-3 mb-6">
          <div className="bg-blue-50 p-3 rounded-md">
            <div className="text-sm text-gray-600 mb-1">ON POS Net</div>
            <div className="text-lg font-bold text-blue-700">
              ₱{formatWithCommas(onPosNet)}
            </div>
          </div>

          <div className="bg-green-50 p-3 rounded-md">
            <div className="text-sm text-gray-600 mb-1">ON HAND Net</div>
            <div className="text-lg font-bold text-green-700">
              ₱{formatWithCommas(onHandNet)}
            </div>
          </div>

          <div className="bg-purple-50 p-3 rounded-md">
            <div className="text-sm text-gray-600 mb-1">Total Expenses (Cash Register)</div>
            <div className="text-lg font-bold text-purple-700">
              ₱{formatWithCommas(totalExpenses)}
            </div>
          </div>

          {/* Discrepancy - Highlighted */}
          <div className={`p-4 rounded-md border-2 ${
            isBalanced 
              ? 'bg-gray-50 border-gray-300' 
              : isShortage 
              ? 'bg-red-50 border-red-400' 
              : 'bg-yellow-50 border-yellow-400'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-medium text-gray-700">Discrepancy</div>
              {isBalanced && (
                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full font-semibold">
                  ✓ BALANCED
                </span>
              )}
              {isShortage && (
                <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full font-semibold">
                  ⚠ SHORTAGE
                </span>
              )}
              {isSurplus && (
                <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full font-semibold">
                  ⚠ SURPLUS
                </span>
              )}
            </div>
            <div className={`text-2xl font-bold ${
              isBalanced 
                ? 'text-gray-900' 
                : isShortage 
                ? 'text-red-600' 
                : 'text-yellow-600'
            }`}>
              ₱{formatWithCommas(discrepancy)}
            </div>
            <div className="text-xs text-gray-500 mt-2">
              = (HAND Net - POS Net) + Exp (CR)
            </div>
          </div>
        </div>

        {/* Warning Messages */}
        {isShortage && (
          <div className="mb-4 p-3 bg-red-100 border border-red-300 rounded-md">
            <div className="flex items-start">
              <span className="text-red-600 text-xl mr-2">⚠️</span>
              <div>
                <div className="font-semibold text-red-800">Shortage Detected</div>
                <div className="text-sm text-red-700 mt-1">
                  You are short by ₱{formatWithCommas(Math.abs(discrepancy))}. Please verify your counts before proceeding.
                </div>
              </div>
            </div>
          </div>
        )}

        {isSurplus && (
          <div className="mb-4 p-3 bg-yellow-100 border border-yellow-300 rounded-md">
            <div className="flex items-start">
              <span className="text-yellow-600 text-xl mr-2">⚠️</span>
              <div>
                <div className="font-semibold text-yellow-800">Surplus Detected</div>
                <div className="text-sm text-yellow-700 mt-1">
                  You have an excess of ₱{formatWithCommas(discrepancy)}. Please verify your counts before proceeding.
                </div>
              </div>
            </div>
          </div>
        )}

        {isBalanced && (
          <div className="mb-4 p-3 bg-green-100 border border-green-300 rounded-md">
            <div className="flex items-start">
              <span className="text-green-600 text-xl mr-2">✓</span>
              <div>
                <div className="font-semibold text-green-800">Perfectly Balanced</div>
                <div className="text-sm text-green-700 mt-1">
                  Your counts match! Everything is tallied correctly.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Checklist Warnings */}
        {hasChecklistWarnings && (
          <div className="mb-4 p-3 bg-orange-100 border border-orange-300 rounded-md">
            <div className="flex items-start">
              <span className="text-orange-600 text-xl mr-2">📋</span>
              <div>
                <div className="font-semibold text-orange-800">Incomplete Checklist Items</div>
                <div className="text-sm text-orange-700 mt-1 space-y-1">
                  {openingIncomplete > 0 && (
                    <div>• Opening: {openingIncomplete} task{openingIncomplete > 1 ? 's' : ''} incomplete (justification provided)</div>
                  )}
                  {closingIncomplete > 0 && (
                    <div>• Closing: {closingIncomplete} task{closingIncomplete > 1 ? 's' : ''} incomplete (justification provided)</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Confirmation Question */}
        <div className="text-center mb-6">
          <p className="text-gray-700 font-medium">
            {isEdit ? 'Do you want to update this log entry?' : 'Do you want to save this log entry?'}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 bg-gray-500 hover:bg-gray-600 text-white py-3 px-4 rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`flex-1 py-3 px-4 rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
              isBalanced
                ? 'bg-green-600 hover:bg-green-700 text-white'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            {isLoading ? 'Saving...' : (isEdit ? 'Update' : 'Confirm & Save')}
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default ConfirmationModal;

