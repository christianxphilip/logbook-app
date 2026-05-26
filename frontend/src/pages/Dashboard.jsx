import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import StatsCard from '../components/StatsCard';
import { getDashboardStats } from '../services/logService';
import { formatDateDisplay, formatWithCommas } from '../utils/formatNumber';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expenseSearchQuery, setExpenseSearchQuery] = useState('');

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      const response = await getDashboardStats();
      if (response.success) {
        setStats(response.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error || 'Failed to load dashboard'}
        </div>
      </div>
    );
  }

  // Prepare chart data
  const discrepancyChartData = stats.discrepancyTrend.map((item) => ({
    date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    discrepancy: item.discrepancy
  }));

  // Filter recent expenses based on search query
  const filteredExpenses = stats.recentExpenses?.filter((expense) => {
    if (!expenseSearchQuery.trim()) return true;
    const query = expenseSearchQuery.toLowerCase();
    const name = expense.name?.toLowerCase() || '';
    const remarks = expense.remarks?.toLowerCase() || '';
    const deductedFrom = expense.deductedFrom === 'cashRegister' ? 'cash register' :
                       expense.deductedFrom === 'petty' ? 'petty' :
                       expense.deductedFrom === 'changeFund' ? 'change fund' :
                       expense.deductedFrom === 'remittance' ? 'remittance' :
                       expense.deductedFrom?.toLowerCase() || '';
    return name.includes(query) || remarks.includes(query) || deductedFrom.includes(query);
  }) || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-sm text-gray-600">
            Overview of your logbook statistics (Last 30 days)
          </p>
        </div>
        <Link
          to="/log-entry"
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-md font-semibold transition-colors"
        >
          + New Entry
        </Link>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Total Logs"
          value={stats.totalLogs}
          color="blue"
          type="count"
        />
        <StatsCard
          title="Total Discrepancy"
          value={stats.totalDiscrepancy}
          color={stats.totalDiscrepancy >= 0 ? 'green' : 'red'}
          type="currency"
        />
        <StatsCard
          title="Average Discrepancy"
          value={stats.averageDiscrepancy}
          color={stats.averageDiscrepancy >= 0 ? 'green' : 'red'}
          type="currency"
        />
        <StatsCard
          title="Total Expenses"
          value={stats.totalExpenses}
          color="purple"
          type="currency"
        />
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatsCard
          title="Total Cash Remittance"
          value={stats.totalRemittanceCash}
          color="green"
        />
        <StatsCard
          title="Total GCash Remittance"
          value={stats.totalRemittanceGcash}
          color="green"
        />
        <StatsCard
          title="Discrepancies"
          value={`+${stats.positiveDiscrepancies} / -${stats.negativeDiscrepancies}`}
          color="gray"
          subtitle="Positive / Negative"
        />
      </div>

      {/* Charts */}
      {stats.discrepancyTrend.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Discrepancy Trend (Last 7 Days)
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={discrepancyChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip
                formatter={(value) => `₱${formatWithCommas(value)}`}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="discrepancy"
                stroke="#3b82f6"
                strokeWidth={2}
                name="Discrepancy"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Recent Logs */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-800">Recent Logs</h2>
          <Link
              to="/logs"
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            View All →
          </Link>
        </div>
        {stats.recentLogs.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    ON POS Gross
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    ON HAND Gross
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Discrepancy
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {stats.recentLogs.map((log) => (
                  <tr key={log._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDateDisplay(log.date)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ₱{formatWithCommas(log.onPosGross)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ₱{formatWithCommas(log.onHandGross)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span
                        className={`font-semibold ${
                          log.discrepancy > 0
                            ? 'text-green-600'
                            : log.discrepancy < 0
                            ? 'text-red-600'
                            : 'text-gray-900'
                        }`}
                      >
                        ₱{formatWithCommas(log.discrepancy)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                      <Link
                        to={`/log-details/${log._id}`}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">
            No recent logs available
          </p>
        )}
      </div>

      {/* Recent Expenses */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-800">Recent Expenses</h2>
          <Link
            to="/logs"
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            View All Logs →
          </Link>
        </div>
        {/* Search Box */}
        <div className="mb-4">
          <input
            type="text"
            placeholder="Search expenses by name, remarks, or deducted from..."
            value={expenseSearchQuery}
            onChange={(e) => setExpenseSearchQuery(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        {stats.recentExpenses && stats.recentExpenses.length > 0 ? (
          filteredExpenses.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Expense Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Deducted From
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Remarks
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredExpenses.map((expense) => (
                  <tr key={expense._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDateDisplay(expense.date)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {expense.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                      ₱{formatWithCommas(expense.amount)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {expense.deductedFrom === 'cashRegister' ? 'Cash Register' :
                         expense.deductedFrom === 'petty' ? 'Petty' :
                         expense.deductedFrom === 'changeFund' ? 'Change Fund' :
                         expense.deductedFrom === 'remittance' ? 'Remittance' :
                         expense.deductedFrom}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                      {expense.remarks || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                      <Link
                        to={`/log-details/${expense.logId}`}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        View Log
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          ) : (
            <p className="text-gray-500 text-center py-4">
              No expenses found matching "{expenseSearchQuery}"
            </p>
          )
        ) : (
          <p className="text-gray-500 text-center py-4">
            No recent expenses available
          </p>
        )}
      </div>
    </div>
  );
};

export default Dashboard;

