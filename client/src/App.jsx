import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';
import AppLayout from './components/AppLayout';
import AuthPage from './pages/AuthPage';
import BoardPage from './pages/BoardPage';
import HomePage from './pages/HomePage';
import MembersPage from './pages/MembersPage';
import NotFoundPage from './pages/NotFoundPage';
import OverviewPage from './pages/OverviewPage';

// Signed-out visitors go to the login page, which sends them back here afterwards
function RequireAuth() {
  const location = useLocation();
  return localStorage.getItem('token')
    ? <Outlet />
    : <Navigate to="/login" replace state={{ from: location.pathname }} />;
}

// Someone who is already signed in does not need the login page
function GuestOnly() {
  return localStorage.getItem('token') ? <Navigate to="/" replace /> : <Outlet />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster richColors position="top-right" />
      <Routes>
        <Route element={<GuestOnly />}>
          <Route path="/login" element={<AuthPage key="login" mode="login" />} />
          <Route path="/register" element={<AuthPage key="register" mode="register" />} />
        </Route>

        <Route element={<RequireAuth />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/w/:workspaceId">
              <Route index element={<Navigate to="overview" replace />} />
              <Route path="overview" element={<OverviewPage />} />
              <Route path="board" element={<BoardPage />} />
              <Route path="members" element={<MembersPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
