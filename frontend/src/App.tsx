import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { NotificationProvider } from './hooks/NotificationContext';
import { AIPredictionsPage } from './pages/AIPredictionsPage';
import { AnalyticsReportsPage } from './pages/AnalyticsReportsPage';
import { BlockSchedulingPage } from './pages/BlockSchedulingPage';
import { MaintenanceManagementPage } from './pages/MaintenanceManagementPage';
import { OptimizationCenterPage } from './pages/OptimizationCenterPage';
import { OverviewDashboard } from './pages/OverviewDashboard';
import { RailwayNetworkPage } from './pages/RailwayNetworkPage';
import { SettingsPage } from './pages/SettingsPage';
import { TrackMonitoringPage } from './pages/TrackMonitoringPage';
import { TrainOperationsPage } from './pages/TrainOperationsPage';

export function App() {
  return (
    <BrowserRouter>
      <NotificationProvider>
        <AppLayout>
          <Routes>
            <Route path="/" element={<OverviewDashboard />} />
            <Route path="/network" element={<RailwayNetworkPage />} />
            <Route path="/trains" element={<TrainOperationsPage />} />
            <Route path="/tracks" element={<TrackMonitoringPage />} />
            <Route path="/maintenance" element={<MaintenanceManagementPage />} />
            <Route path="/scheduling" element={<BlockSchedulingPage />} />
            <Route path="/optimization" element={<OptimizationCenterPage />} />
            <Route path="/predictions" element={<AIPredictionsPage />} />
            <Route path="/analytics" element={<AnalyticsReportsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppLayout>
      </NotificationProvider>
    </BrowserRouter>
  );
}

export default App;

