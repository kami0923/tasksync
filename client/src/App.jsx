import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AuthPage from './AuthPage';

import Dashboard from './Dashboard';

function Home() {
  return localStorage.getItem('token') ? <Dashboard /> : <Navigate to="/login" />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="*" element={
  <div className="card items-center text-center">
    <p className="text-7xl font-black text-indigo-600">404</p>
    <h1>Page not found</h1>
    <a className="font-semibold text-indigo-600" href="/">Go back home</a>
  </div>
} />
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<AuthPage key="login" mode="login" />} />
        <Route path="/register" element={<AuthPage key="register" mode="register" />} />
      </Routes>
    </BrowserRouter>
  );
}