
import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useAppContext } from './context/AppContext';
import Sidebar from './components/Layout/Sidebar';
import Navbar from './components/Layout/Navbar';

// Pages
import Dashboard from './pages/Dashboard';
import Cars from './pages/Cars';
import Expenses from './pages/Expenses';
import Maintenance from './pages/Maintenance';
import Rentals from './pages/Rentals';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Login from './pages/Login';

const AuthenticatedLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, language } = useAppContext();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex min-h-screen bg-slate-50" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar />
        <main className="flex-1 overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
};

const AppRoutes: React.FC = () => {
  const { user } = useAppContext();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      
      <Route path="/" element={<AuthenticatedLayout><Dashboard /></AuthenticatedLayout>} />
      <Route path="/cars" element={<AuthenticatedLayout><Cars /></AuthenticatedLayout>} />
      <Route path="/expenses" element={<AuthenticatedLayout><Expenses /></AuthenticatedLayout>} />
      <Route path="/maintenance" element={<AuthenticatedLayout><Maintenance /></AuthenticatedLayout>} />
      <Route path="/rentals" element={<AuthenticatedLayout><Rentals /></AuthenticatedLayout>} />
      <Route path="/reports" element={<AuthenticatedLayout><Reports /></AuthenticatedLayout>} />
      <Route path="/settings" element={<AuthenticatedLayout><Settings /></AuthenticatedLayout>} />
      
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AppProvider>
  );
};

export default App;
