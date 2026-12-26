import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import { ToastHost } from './components/ui';
import RequireAuth from './features/auth/RequireAuth';
import RequirePaid from './features/auth/RequirePaid';
import AuthPage from './features/auth/AuthPage';
import AdminPage from './features/admin/AdminPage';
import CheckoutPage from './pages/CheckoutPage';
import LandingPage from './pages/LandingPage';
import SharePage from './features/share/SharePage';
import DashboardPage from './pages/DashboardPage';
import NaskahPage from './features/naskah/NaskahPage';
import TeleprompterPage from './features/teleprompter/TeleprompterPage';
import HistoryPage from './features/history/HistoryPage';
import SettingsPage from './features/settings/SettingsPage';
import EbookPage from './features/ebook/EbookPage';
import ProPage from './features/billing/ProPage';
import TutorialPage from './features/tutorial/TutorialPage';
import TemplatesPage from './features/templates/TemplatesPage';
import { useSession } from './store/session';

export default function App() {
  const init = useSession((s) => s.init);
  useEffect(() => { init(); }, [init]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/s/:slug" element={<SharePage />} />
        <Route
          path="/app"
          element={
            <RequireAuth>
              <RequirePaid>
                <Layout />
              </RequirePaid>
            </RequireAuth>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="naskah" element={<NaskahPage />} />
          <Route path="ebook" element={<EbookPage />} />
          <Route path="teleprompter" element={<TeleprompterPage />} />
          <Route path="template" element={<TemplatesPage />} />
          <Route path="riwayat" element={<HistoryPage />} />
          <Route path="pro" element={<ProPage />} />
          <Route path="tutorial" element={<TutorialPage />} />
          <Route path="admin" element={<AdminPage />} />
          <Route path="pengaturan" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastHost />
    </BrowserRouter>
  );
}
