import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/Layout';
import Auth from './pages/Auth';

// Existing Modules
import Dashboard from './pages/Dashboard';
import Patients from './pages/Patients';
import PatientDetails from './pages/PatientDetails';
import Doctors from './pages/Doctors';
import Monitoring from './pages/Monitoring';
import BloodBank from './pages/BloodBank';
import Appointments from './pages/Appointments';
import Records from './pages/Records';
import Staff from './pages/Staff';
import Ambulance from './pages/Ambulance';

// New High-Priority Modules
import Telemedicine from './pages/Telemedicine';
import AIRisk from './pages/AIRisk';
import Notifications from './pages/Notifications';
import Admissions from './pages/Admissions';
import Beds from './pages/Beds';
import Emergency from './pages/Emergency';

// Placeholder for New Modules
import PlaceholderPage from './pages/PlaceholderPage';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<Auth />} />
      <Route path="/register" element={<Auth />} />
      <Route element={
        <ProtectedRoute>
          <Layout />
        </ProtectedRoute>
      }>
        {/* Clinical */}
        <Route path="/" element={<Dashboard />} />
        <Route path="/patients" element={<Patients />} />
        <Route path="/patients/:id" element={<PatientDetails />} />
        <Route path="/admissions" element={<Admissions />} />
        <Route path="/appointments" element={<Appointments />} />
        <Route path="/monitoring" element={<Monitoring />} />
        <Route path="/records" element={<Records />} />
        <Route path="/telemedicine" element={<Telemedicine />} />
        <Route path="/notifications" element={<Notifications />} />

        {/* Operations */}
        <Route path="/beds" element={<Beds />} />
        <Route path="/ambulance" element={<Ambulance />} />
        <Route path="/emergency" element={<Emergency />} />
        <Route path="/bloodbank" element={<BloodBank />} />

        {/* Management */}
        <Route path="/doctors" element={<ProtectedRoute allowedRoles={['Admin']}><Doctors /></ProtectedRoute>} />
        <Route path="/staff" element={<ProtectedRoute allowedRoles={['Admin']}><Staff /></ProtectedRoute>} />

        {/* System & Intelligence */}
        <Route path="/ai-prediction" element={<AIRisk />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppProvider>
          <Router>
            <Toaster position="top-right" toastOptions={{ className: 'dark:bg-[#121217] dark:text-white dark:border dark:border-white/5' }} />
            <AppRoutes />
          </Router>
        </AppProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
