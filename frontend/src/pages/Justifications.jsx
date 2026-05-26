import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getJustifications } from '../services/logService';
import { formatDateDisplay } from '../utils/formatNumber';

const Justifications = () => {
  const { user } = useAuth();
  const [justifications, setJustifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all'); // 'all', 'unlock', 'opening_checklist', 'closing_checklist'

  useEffect(() => {
    if (!user) {
      setError('Admin access required');
      setLoading(false);
      return;
    }
    loadJustifications();
  }, [user]);

  const loadJustifications = async () => {
    try {
      setLoading(true);
      const response = await getJustifications();
      if (response.success) {
        setJustifications(response.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load justifications');
    } finally {
      setLoading(false);
    }
  };

  const getTypeLabel = (type) => {
    const labels = {
      unlock: '🔓 Unlock Opening Balances',
      opening_checklist: '🌅 Opening Checklist',
      closing_checklist: '🌙 Closing Checklist'
    };
    return labels[type] || type;
  };

  const getTypeColor = (type) => {
    const colors = {
      unlock: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      opening_checklist: 'bg-blue-100 text-blue-800 border-blue-300',
      closing_checklist: 'bg-indigo-100 text-indigo-800 border-indigo-300'
    };
    return colors[type] || 'bg-gray-100 text-gray-800 border-gray-300';
  };

  const filteredJustifications = filter === 'all' 
    ? justifications 
    : justifications.filter(j => j.type === filter);

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          Admin access required. Please log in.
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <p className="text-gray-600">Loading justifications...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Justifications</h1>
        <p className="mt-1 text-sm text-gray-600">
          Review all unlock and checklist justifications
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="mb-6 bg-white rounded-lg shadow-md p-4">
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              filter === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All ({justifications.length})
          </button>
          <button
            onClick={() => setFilter('unlock')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              filter === 'unlock'
                ? 'bg-yellow-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Unlocks ({justifications.filter(j => j.type === 'unlock').length})
          </button>
          <button
            onClick={() => setFilter('opening_checklist')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              filter === 'opening_checklist'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Opening ({justifications.filter(j => j.type === 'opening_checklist').length})
          </button>
          <button
            onClick={() => setFilter('closing_checklist')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              filter === 'closing_checklist'
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Closing ({justifications.filter(j => j.type === 'closing_checklist').length})
          </button>
        </div>
      </div>

      {/* Justifications List */}
      {filteredJustifications.length > 0 ? (
        <div className="space-y-4">
          {filteredJustifications.map((justification) => (
            <div
              key={justification.id}
              className="bg-white rounded-lg shadow-md p-6 border-l-4"
              style={{
                borderLeftColor: 
                  justification.type === 'unlock' ? '#fbbf24' :
                  justification.type === 'opening_checklist' ? '#3b82f6' :
                  '#6366f1'
              }}
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getTypeColor(justification.type)}`}>
                      {getTypeLabel(justification.type)}
                    </span>
                    {justification.type === 'unlock' && (
                      <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                        justification.openingLocked 
                          ? 'bg-red-100 text-red-800' 
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {justification.openingLocked ? 'Still Locked' : 'Unlocked'}
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-gray-600 space-y-1">
                    <div>
                      <span className="font-medium">Date:</span> {formatDateDisplay(justification.date)}
                    </div>
                    <div>
                      <span className="font-medium">Staff:</span> {justification.staff}
                    </div>
                    {justification.performedBy && (
                      <div>
                        <span className="font-medium">Performed By:</span> {justification.performedBy}
                      </div>
                    )}
                    {justification.timestamp && (
                      <div>
                        <span className="font-medium">Timestamp:</span>{' '}
                        {new Date(justification.timestamp).toLocaleString()}
                      </div>
                    )}
                  </div>
                </div>
                <Link
                  to={`/log-details/${justification.logId}`}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium whitespace-nowrap ml-4"
                >
                  View Log →
                </Link>
              </div>
              <div className="mt-4 p-4 bg-gray-50 rounded-md border border-gray-200">
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Justification:</h4>
                <p className="text-sm text-gray-800 whitespace-pre-wrap">
                  {justification.justification}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-500">No justifications found</p>
        </div>
      )}
    </div>
  );
};

export default Justifications;

