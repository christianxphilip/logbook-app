import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link, useSearchParams } from 'react-router-dom';
import { getLogById, acknowledgeRemittance } from '../services/logService';
import { useAuth } from '../context/AuthContext';
import { formatDateDisplay, formatWithCommas } from '../utils/formatNumber';
import ChecklistModal from '../components/ChecklistModal';

const LogDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [log, setLog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { isAuthenticated, user } = useAuth();
  const [searchParams] = useSearchParams();
  const [showOpeningChecklist, setShowOpeningChecklist] = useState(false);
  const [showClosingChecklist, setShowClosingChecklist] = useState(false);

  useEffect(() => {
    loadLog();
  }, [id]);

  const loadLog = async () => {
    try {
      setLoading(true);
      const response = await getLogById(id);
      if (response.success) {
        setLog(response.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load log entry');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (error || !log) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error || 'Log entry not found'}
        </div>
        <button
          onClick={() => navigate('/logs')}
          className="mt-4 text-blue-600 hover:text-blue-800"
        >
          ← Back to Logs
        </button>
      </div>
    );
  }

  const calc = log.closing?.calculated || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Log Entry Details</h1>
          <p className="mt-1 text-sm text-gray-600">
            {formatDateDisplay(log.date)}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to={`/log-entry/${log._id}`}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors"
          >
            Edit
          </Link>
          {isAuthenticated && !log.remittanceReceipt?.receivedAt && (
            <a
              href="#remittance"
              className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-md transition-colors"
            >
              Mark Received
            </a>
          )}
          <button
            onClick={() => navigate('/logs')}
            className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md transition-colors"
          >
            Back
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {/* Opening Balance */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Opening Balance</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-gray-600">Cash</p>
              <p className="text-lg font-semibold">₱{formatWithCommas(log.opening.cash)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Petty</p>
              <p className="text-lg font-semibold">₱{formatWithCommas(log.opening.petty)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Change Fund</p>
              <p className="text-lg font-semibold">
                ₱{formatWithCommas(log.opening.changeFund)}
              </p>
            </div>
          </div>

          {/* Inventory Summary (Opening) */}
          <div className="mt-6 pt-4 border-t border-gray-200">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Opening Inventory</h3>
            {log.opening.inventory && log.opening.inventory.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {log.opening.inventory.map((item, idx) => (
                  <div key={idx} className="bg-gray-50 p-2 rounded border border-gray-100">
                    <p className="text-xs text-gray-500 uppercase">{item.itemName}</p>
                    <p className="text-base font-semibold text-gray-800">
                      {item.count} <span className="text-xs font-normal text-gray-600">{item.unit}</span>
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-500 italic">No inventory recorded</p>
            )}
          </div>

          {log.opening.staff && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-600">Opening Staff</p>
              <p className="text-lg font-semibold">{log.opening.staff}</p>
            </div>
          )}
        </div>

        {/* Opening Checklist Summary */}
        {log.openingChecklist && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                <span>🌅</span> Opening Checklist
              </h2>
              {log.openingChecklist.items && log.openingChecklist.items.length > 0 && (
                <button
                  onClick={() => setShowOpeningChecklist(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors text-sm font-medium"
                >
                  View Checklist
                </button>
              )}
            </div>

            {log.openingChecklist.items && log.openingChecklist.items.length > 0 ? (
              <div className="mt-4">
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-gray-600">
                    Completed: <span className="font-semibold text-green-600">
                      {log.openingChecklist.items.filter(i => i.completed).length}/{log.openingChecklist.items.length}
                    </span>
                  </span>
                  {log.openingChecklist.justification && log.openingChecklist.justification.trim() !== '' && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                      ⚠️ Has Justification
                    </span>
                  )}
                  {log.openingChecklist.turnover && log.openingChecklist.turnover.trim() !== '' && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      📝 Has Turnover Notes
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-gray-500 mt-4">No checklist items recorded</p>
            )}
          </div>
        )}

        {/* Closing Checklist Summary */}
        {log.closingChecklist && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                <span>🌙</span> Closing Checklist
              </h2>
              {log.closingChecklist.items && log.closingChecklist.items.length > 0 && (
                <button
                  onClick={() => setShowClosingChecklist(true)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md transition-colors text-sm font-medium"
                >
                  View Checklist
                </button>
              )}
            </div>

            {log.closingChecklist.items && log.closingChecklist.items.length > 0 ? (
              <div className="mt-4">
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-gray-600">
                    Completed: <span className="font-semibold text-green-600">
                      {log.closingChecklist.items.filter(i => i.completed).length}/{log.closingChecklist.items.length}
                    </span>
                  </span>
                  {log.closingChecklist.justification && log.closingChecklist.justification.trim() !== '' && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                      ⚠️ Has Justification
                    </span>
                  )}
                  {log.closingChecklist.turnover && log.closingChecklist.turnover.trim() !== '' && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      📝 Has Turnover Notes
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-gray-500 mt-4">No checklist items recorded</p>
            )}
          </div>
        )}

        {/* Closing */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Closing</h2>

          <div className="mb-4">
            <p className="text-sm text-gray-600">Closing Staff</p>
            <p className="text-lg font-semibold">{log.closing.staff || 'N/A'}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-gray-200 rounded-lg p-4">
              <h3 className="font-semibold text-gray-700 mb-3">ON POS</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Cash:</span>
                  <span className="font-medium">
                    ₱{formatWithCommas(log.closing.onPos.cash)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">GCash:</span>
                  <span className="font-medium">
                    ₱{formatWithCommas(log.closing.onPos.gcash)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Grab:</span>
                  <span className="font-medium">
                    ₱{formatWithCommas(log.closing.onPos.grab)}
                  </span>
                </div>
              </div>
            </div>

            <div className="border border-gray-200 rounded-lg p-4">
              <h3 className="font-semibold text-gray-700 mb-3">ON HAND</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Cash:</span>
                  <span className="font-medium">
                    ₱{formatWithCommas(log.closing.onHand.cash)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">GCash:</span>
                  <span className="font-medium">
                    ₱{formatWithCommas(log.closing.onHand.gcash)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Grab:</span>
                  <span className="font-medium">
                    ₱{formatWithCommas(log.closing.onHand.grab)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <p className="text-sm text-gray-600">Closing Petty</p>
              <p className="text-lg font-semibold">₱{formatWithCommas(log.closing.petty)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Closing Change Fund</p>
              <p className="text-lg font-semibold">
                ₱{formatWithCommas(log.closing.changeFund)}
              </p>
            </div>
          </div>

          {/* Inventory Summary (Closing) */}
          <div className="mt-6 pt-4 border-t border-gray-200">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Closing Inventory</h3>
            {log.closing.inventory && log.closing.inventory.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {log.closing.inventory.map((item, idx) => (
                  <div key={idx} className="bg-gray-50 p-2 rounded border border-gray-100">
                    <p className="text-xs text-gray-500 uppercase">{item.itemName}</p>
                    <p className="text-base font-semibold text-gray-800">
                      {item.count} <span className="text-xs font-normal text-gray-600">{item.unit}</span>
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-500 italic">No inventory recorded</p>
            )}
          </div>
        </div>

        {/* Expenses */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Expenses</h2>
          {log.expenses && log.expenses.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      Name
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      Amount
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      Deducted From
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      Remittance Date
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      Remarks
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {log.expenses.map((expense, index) => (
                    <tr key={index}>
                      <td className="px-4 py-2 text-sm text-gray-900">{expense.name}</td>
                      <td className="px-4 py-2 text-sm text-gray-900">
                        ₱{formatWithCommas(expense.amount)}
                      </td>
                      <td className="px-4 py-2 text-sm text-gray-900">
                        {expense.deductedFrom === 'cashRegister'
                          ? 'Cash Register'
                          : expense.deductedFrom === 'petty'
                            ? 'Petty'
                            : expense.deductedFrom === 'changeFund'
                              ? 'Change Fund'
                              : 'Remittance'}
                      </td>
                      <td className="px-4 py-2 text-sm text-gray-900">
                        {expense.deductedFrom === 'remittance'
                          ? (expense.remittanceDate ? new Date(expense.remittanceDate).toLocaleDateString() : '-')
                          : '-'}
                      </td>
                      <td className="px-4 py-2 text-sm text-gray-500">
                        {expense.remarks || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500">No expenses recorded</p>
          )}
        </div>

        {/* Remittance Receipt (Admin) */}
        <div id="remittance" className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Remittance Receipt</h2>
          {log.remittanceReceipt?.receivedAt ? (
            <div className="text-sm text-gray-700 space-y-1">
              <div>
                <span className="font-medium">Received At:</span>{' '}
                {new Date(log.remittanceReceipt.receivedAt).toLocaleString()}
              </div>
              <div>
                <span className="font-medium">Received By:</span>{' '}
                {log.remittanceReceipt.receivedBy || '—'}
              </div>
              <div>
                <span className="font-medium">Staff:</span>{' '}
                {log.remittanceReceipt.staff || '—'}
              </div>
            </div>
          ) : (
            <RemittanceAckForm logId={log._id} onSuccess={loadLog} />
          )}
        </div>

        {/* Calculated Results */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Calculated Results</h2>
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-700">ON POS Gross:</span>
              <span className="font-semibold">₱{formatWithCommas(calc.onPosGross || 0)}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-700">ON POS Net:</span>
              <span className="font-semibold">₱{formatWithCommas(calc.onPosNet || 0)}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-700">ON HAND Gross:</span>
              <span className="font-semibold">₱{formatWithCommas(calc.onHandGross || 0)}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-700">ON HAND Net:</span>
              <span className="font-semibold">₱{formatWithCommas(calc.onHandNet || 0)}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-700">Total Expenses (Cash Register):</span>
              <span className="font-semibold">
                ₱{formatWithCommas(calc.totalExpensesCashRegister || 0)}
              </span>
            </div>
            <div className="flex justify-between py-3 border-b-2 bg-yellow-50 px-3 rounded">
              <span className="text-gray-900 font-semibold">Total Discrepancy:</span>
              <span
                className={`font-bold ${calc.discrepancy > 0
                  ? 'text-green-600'
                  : calc.discrepancy < 0
                    ? 'text-red-600'
                    : 'text-gray-900'
                  }`}
              >
                ₱{formatWithCommas(calc.discrepancy || 0)}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4 px-3 py-2 bg-yellow-50 bg-opacity-50 rounded-b">
              <div className="text-sm">
                <span className="text-gray-600 block text-xs uppercase font-bold">Cash Discrepancy</span>
                <span className={`font-semibold ${calc.discrepancyCash < 0 ? 'text-red-600' : 'text-gray-800'}`}>
                  ₱{formatWithCommas(calc.discrepancyCash || 0)}
                </span>
              </div>
              <div className="text-sm">
                <span className="text-gray-600 block text-xs uppercase font-bold">GCash Discrepancy</span>
                <span className={`font-semibold ${calc.discrepancyGcash < 0 ? 'text-red-600' : 'text-gray-800'}`}>
                  ₱{formatWithCommas(calc.discrepancyGcash || 0)}
                </span>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Payments</h3>
              <div className="flex justify-between py-2 border-b">
                <span className="text-gray-700">GCash Payments (POS):</span>
                <span className="font-semibold">₱{formatWithCommas(log.closing.onPos.gcash || 0)}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-gray-700">Cash Payments (POS Net):</span>
                <span className="font-semibold">₱{formatWithCommas((log.closing.onPos.cash || 0) - (log.opening.cash || 0))}</span>
              </div>
            </div>
            <div className="flex justify-between py-2 border-b mt-4">
              <span className="text-gray-700">Remittance Cash:</span>
              <span className="font-semibold">
                ₱{formatWithCommas(calc.remittanceCash || 0)}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-700">Remittance GCash:</span>
              <span className="font-semibold">
                ₱{formatWithCommas(calc.remittanceGcash || 0)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Opening Checklist Modal */}
      {log.openingChecklist && (
        <ChecklistModal
          isOpen={showOpeningChecklist}
          onClose={() => setShowOpeningChecklist(false)}
          type="opening"
          checklist={log.openingChecklist}
          onChange={() => { }} // No-op since read-only
          readOnly={true}
        />
      )}

      {/* Closing Checklist Modal */}
      {log.closingChecklist && (
        <ChecklistModal
          isOpen={showClosingChecklist}
          onClose={() => setShowClosingChecklist(false)}
          type="closing"
          checklist={log.closingChecklist}
          onChange={() => { }} // No-op since read-only
          readOnly={true}
        />
      )}
    </div>
  );
};

export default LogDetails;

const RemittanceAckForm = ({ logId, onSuccess }) => {
  const [receivedAt, setReceivedAt] = useState(() => new Date().toISOString().slice(0, 16));
  const [receivedBy, setReceivedBy] = useState('');
  const [staff, setStaff] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <p className="text-sm text-gray-500">Login to mark remittance as received.</p>;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        receivedAt: new Date(receivedAt).toISOString(),
        receivedBy,
        staff
      };
      const res = await acknowledgeRemittance(logId, payload);
      if (res.success) {
        onSuccess?.();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Received At</label>
        <input
          type="datetime-local"
          value={receivedAt}
          onChange={(e) => setReceivedAt(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Received By</label>
        <input
          type="text"
          value={receivedBy}
          onChange={(e) => setReceivedBy(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Admin name"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Staff (Sender)</label>
        <input
          type="text"
          value={staff}
          onChange={(e) => setStaff(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Closing staff"
          required
        />
      </div>
      <div className="md:col-span-3">
        <button
          type="submit"
          disabled={submitting}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md transition-colors"
        >
          {submitting ? 'Saving...' : 'Mark as Received'}
        </button>
      </div>
    </form>
  );
};
