import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import LogTable from '../components/LogTable';
import { getLogs, deleteLog, acknowledgeRemittanceBulk } from '../services/logService';
import { formatDateForInput } from '../utils/formatNumber';

const LogHistory = () => {
  const navigate = useNavigate();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0
  });
  const [selectedIds, setSelectedIds] = useState([]);
  const [showAckModal, setShowAckModal] = useState(false);
  const [ackPayload, setAckPayload] = useState({
    receivedAt: '',
    receivedBy: '',
    staff: ''
  });

  // Date filters
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    loadLogs();
  }, [pagination.page, startDate, endDate]);

  const loadLogs = async () => {
    try {
      setLoading(true);
      setError('');
      const params = {
        page: pagination.page,
        limit: pagination.limit
      };

      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const response = await getLogs(params);

      if (response.success) {
        setLogs(response.data.logs);
        setPagination(response.data.pagination);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load logs');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this log entry?')) {
      return;
    }

    try {
      const response = await deleteLog(id);
      if (response.success) {
        loadLogs(); // Reload logs after deletion
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete log');
    }
  };

  const handleClearFilters = () => {
    setStartDate('');
    setEndDate('');
  };

  const handlePreviousPage = () => {
    if (pagination.page > 1) {
      setPagination({ ...pagination, page: pagination.page - 1 });
    }
  };

  const handleNextPage = () => {
    if (pagination.page < pagination.pages) {
      setPagination({ ...pagination, page: pagination.page + 1 });
    }
  };

  // Export to CSV
  const handleExport = () => {
    if (logs.length === 0) {
      alert('No logs to export');
      return;
    }

    const headers = [
      'Date',
      'Opening Cash',
      'ON POS Gross',
      'ON POS Net',
      'ON HAND Gross',
      'ON HAND Net',
      'Discrepancy',
      'Remittance Cash',
      'Remittance GCash',
      'Total Expenses'
    ];

    const rows = logs.map((log) => {
      const calc = log.closing?.calculated || {};
      return [
        new Date(log.date).toLocaleDateString(),
        log.opening.cash,
        calc.onPosGross || 0,
        calc.onPosNet || 0,
        calc.onHandGross || 0,
        calc.onHandNet || 0,
        calc.discrepancy || 0,
        calc.remittanceCash || 0,
        calc.remittanceGcash || 0,
        calc.totalExpensesCashRegister || 0
      ];
    });

    const csvContent = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `logbook-export-${formatDateForInput(new Date())}.csv`;
    a.click();
  };

  const openAckModal = () => {
    setAckPayload({
      receivedAt: new Date().toISOString().slice(0, 16),
      receivedBy: '',
      staff: ''
    });
    setShowAckModal(true);
  };

  const submitAck = async () => {
    if (selectedIds.length === 0) return;
    try {
      setLoading(true);
      setError('');
      const payload = {
        receivedAt: new Date(ackPayload.receivedAt).toISOString(),
        receivedBy: ackPayload.receivedBy,
        staff: ackPayload.staff
      };
      const res = await acknowledgeRemittanceBulk(selectedIds, payload);
      if (res.success) {
        setShowAckModal(false);
        setSelectedIds([]);
        await loadLogs();
      } else {
        setError('Failed to mark as received');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to mark as received');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Logs</h1>
        <p className="mt-1 text-sm text-gray-600">
          View and manage all your log entries
        </p>
      </div>

      {/* Filters and Actions */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              End Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={handleClearFilters}
              className="w-full bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md transition-colors"
            >
              Clear Filters
            </button>
          </div>
          <div className="flex items-end">
            <button
              onClick={handleExport}
              className="w-full bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md transition-colors"
            >
              Export CSV
            </button>
          </div>
          {selectedIds.length > 0 && (
            <div className="md:col-span-4 flex justify-end">
              <button
                onClick={openAckModal}
                className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-md transition-colors"
              >
                Mark Received ({selectedIds.length})
              </button>
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-8">
          <p className="text-gray-600">Loading logs...</p>
        </div>
      ) : (
        <>
          <LogTable
            logs={logs}
            onDelete={handleDelete}
            selectedIds={selectedIds}
            onSelectionChange={setSelectedIds}
          />

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="mt-6 flex items-center justify-between bg-white rounded-lg shadow-md px-6 py-4">
              <div className="text-sm text-gray-700">
                Showing page {pagination.page} of {pagination.pages} ({pagination.total}{' '}
                total entries)
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handlePreviousPage}
                  disabled={pagination.page === 1}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                <button
                  onClick={handleNextPage}
                  disabled={pagination.page === pagination.pages}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {showAckModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAckModal(false);
          }}
        >
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Mark Remittance as Received</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Received At</label>
                <input
                  type="datetime-local"
                  value={ackPayload.receivedAt}
                  onChange={(e) => setAckPayload({ ...ackPayload, receivedAt: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Received By</label>
                <input
                  type="text"
                  value={ackPayload.receivedBy}
                  onChange={(e) => setAckPayload({ ...ackPayload, receivedBy: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Admin name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Staff (Sender)</label>
                <input
                  type="text"
                  value={ackPayload.staff}
                  onChange={(e) => setAckPayload({ ...ackPayload, staff: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Closing staff"
                />
              </div>
            </div>
            <div className="flex gap-2 justify-end mt-6">
              <button
                type="button"
                onClick={() => setShowAckModal(false)}
                className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={submitAck}
                className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-md transition-colors"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LogHistory;

