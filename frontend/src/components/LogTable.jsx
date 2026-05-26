import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { formatDateDisplay, formatWithCommas } from '../utils/formatNumber';

const LogTable = ({ logs, onDelete, selectedIds = [], onSelectionChange }) => {
  const { isAuthenticated } = useAuth();
  const allSelectableIds = logs
    ? logs.filter((l) => !l.remittanceReceipt?.receivedAt).map((l) => l._id)
    : [];
  const isAllSelected =
    allSelectableIds.length > 0 &&
    allSelectableIds.every((id) => selectedIds.includes(id));

  const toggleAll = () => {
    if (!onSelectionChange) return;
    if (isAllSelected) {
      onSelectionChange(selectedIds.filter((id) => !allSelectableIds.includes(id)));
    } else {
      const merged = Array.from(new Set([...(selectedIds || []), ...allSelectableIds]));
      onSelectionChange(merged);
    }
  };

  const toggleOne = (id) => {
    if (!onSelectionChange) return;
    if (selectedIds.includes(id)) {
      onSelectionChange(selectedIds.filter((x) => x !== id));
    } else {
      onSelectionChange([...(selectedIds || []), id]);
    }
  };
  if (!logs || logs.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <p className="text-gray-500">No log entries found</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="w-full">
        <table className="w-full divide-y divide-gray-200 table-auto">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-2 py-3 w-8">
                {isAuthenticated && (
                  <input
                    type="checkbox"
                    checked={isAllSelected}
                    onChange={toggleAll}
                    aria-label="Select all pending"
                  />
                )}
              </th>
              <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date
              </th>
              <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                ON POS Gross
              </th>
              <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                ON HAND Gross
              </th>
              <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Discrepancy
              </th>
              <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Remit Cash
              </th>
              <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Remit GCash
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {logs.map((log) => {
              const calc = log.closing?.calculated || {};
              const discrepancy = calc.discrepancy || 0;

              return (
                <tr key={log._id} className="hover:bg-gray-50">
                  <td className="px-2 py-3 whitespace-nowrap">
                    {isAuthenticated && !log.remittanceReceipt?.receivedAt ? (
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(log._id)}
                        onChange={() => toggleOne(log._id)}
                        aria-label="Select log"
                      />
                    ) : null}
                  </td>
                  <td className="px-2 py-3 whitespace-nowrap text-xs text-gray-900">
                    {formatDateDisplay(log.date)}
                  </td>
                  <td className="px-2 py-3 whitespace-nowrap text-xs text-gray-900">
                    ₱{formatWithCommas(calc.onPosGross || 0)}
                  </td>
                  <td className="px-2 py-3 whitespace-nowrap text-xs text-gray-900">
                    ₱{formatWithCommas(calc.onHandGross || 0)}
                  </td>
                  <td className="px-2 py-3 whitespace-nowrap text-xs">
                    <span
                      className={`font-semibold ${
                        discrepancy > 0
                          ? 'text-green-600'
                          : discrepancy < 0
                          ? 'text-red-600'
                          : 'text-gray-900'
                      }`}
                    >
                      ₱{formatWithCommas(discrepancy)}
                    </span>
                  </td>
                  <td className="px-2 py-3 whitespace-nowrap text-xs text-gray-900">
                    ₱{formatWithCommas(calc.remittanceCash || 0)}
                  </td>
                  <td className="px-2 py-3 whitespace-nowrap text-xs text-gray-900">
                    ₱{formatWithCommas(calc.remittanceGcash || 0)}
                  </td>
                  <td className="px-2 py-3 whitespace-nowrap text-right text-xs font-medium space-x-1">
                    <Link
                      to={`/log-details/${log._id}`}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      View
                    </Link>
                    <Link
                      to={`/log-entry/${log._id}`}
                      className="text-green-600 hover:text-green-900"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => onDelete(log._id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LogTable;

