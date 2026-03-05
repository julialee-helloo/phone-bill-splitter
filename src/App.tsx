import { Routes, Route, Navigate } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { HomePage } from './pages/HomePage';
import { BillDetailPage } from './pages/BillDetailPage';
import { OutstandingPage } from './pages/OutstandingPage';
import { PaidPage } from './pages/PaidPage';
import { SettingsPage } from './pages/SettingsPage';
import { UploadPage } from './pages/UploadPage';
import { useAppState } from './context/AppState';

function App() {
  const { members, onSaveBill } = useAppState();
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/upload" element={<UploadPage members={members} onSaveBill={onSaveBill} />} />
        <Route path="/outstanding" element={<OutstandingPage />} />
        <Route path="/paid" element={<PaidPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/bills/:billId" element={<BillDetailPage />} />
      </Routes>
    </AppShell>
  );
}

export default App;
