import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import LogEntry from './pages/LogEntry';
import LogHistory from './pages/LogHistory';
import LogDetails from './pages/LogDetails';
import ChecklistManagement from './pages/ChecklistManagement';
import Justifications from './pages/Justifications';
import InventoryManagement from './pages/InventoryManagement';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/dashboard"
              element={
                <PrivateRoute>
                  <Dashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/checklist-management"
              element={
                <PrivateRoute>
                  <ChecklistManagement />
                </PrivateRoute>
              }
            />
            <Route
              path="/inventory"
              element={
                <PrivateRoute>
                  <InventoryManagement />
                </PrivateRoute>
              }
            />
            <Route path="/log-entry" element={<LogEntry />} />
            <Route path="/log-entry/:id" element={<LogEntry />} />
            <Route path="/logs" element={<LogHistory />} />
            <Route path="/log-details/:id" element={<LogDetails />} />
            <Route path="/" element={<Navigate to="/log-entry" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;

