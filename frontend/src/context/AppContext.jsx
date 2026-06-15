import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api';
import { useAuth } from './AuthContext';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalPatients: { count: 0, delta: 0 },
    icuPatients: { count: 0, delta: 0 },
    emergency: { count: 0, delta: 0 },
    appointments: { count: 0, delta: 0 }
  });
  const [loadingStats, setLoadingStats] = useState(true);

  const fetchStats = async () => {
    if (!user) return;
    try {
      setLoadingStats(true);
      const res = await api.get('/dashboard/stats');
      setStats(res.data);
    } catch (error) {
      console.error('Error fetching global stats', error);
    } finally {
      setLoadingStats(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [user]);

  // Use this function across components to force a refresh of dashboard metrics
  const refreshGlobalState = () => {
    fetchStats();
  };

  return (
    <AppContext.Provider value={{ stats, loadingStats, refreshGlobalState }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
