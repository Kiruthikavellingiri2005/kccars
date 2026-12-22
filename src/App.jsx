import React, { useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import BuyCarsPage from './pages/BuyCarsPage';
import CarDetailsPage from './pages/CarDetailsPage';
import SellCarPage from './pages/SellCarPage';
import ServicesPage from './pages/ServicesPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import {
  getCars,
  getLoggedInUser,
  isAdminLoggedIn,
  seedInitialRequestsIfEmpty,
} from './utils/storage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export default function App() {
  const location = useLocation();
  const [hasSession, setHasSession] = useState(
    () => Boolean(getLoggedInUser()) || isAdminLoggedIn()
  );

  useEffect(() => {
    getCars();
    seedInitialRequestsIfEmpty();
  }, []);

  useEffect(() => {
    const sync = () => {
      setHasSession(Boolean(getLoggedInUser()) || isAdminLoggedIn());
    };
    window.addEventListener('kovai-storage-change', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('kovai-storage-change', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const isAdminRoute =
    location.pathname.startsWith('/admin') && location.pathname !== '/admin-login';
  const isLoginRoute =
    location.pathname === '/login' ||
    location.pathname === '/signup' ||
    (location.pathname === '/' && !hasSession);

  const hideChrome = isAdminRoute || isLoginRoute;

  return (
    <>
      <ScrollToTop />
      {!hideChrome && <Navbar />}
      <main>
        <Routes>
          <Route path="/" element={hasSession ? <HomePage /> : <LoginPage initialMode="login" />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/buy-cars" element={<BuyCarsPage />} />
          <Route path="/car/:id" element={<CarDetailsPage />} />
          <Route path="/sell-car" element={<SellCarPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<LoginPage initialMode="login" />} />
          <Route path="/signup" element={<LoginPage initialMode="signup" />} />
          <Route path="/signup-full" element={<SignupPage />} />
          <Route path="/admin-login" element={<AdminLoginPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={hasSession ? <HomePage /> : <LoginPage initialMode="login" />} />
        </Routes>
      </main>
      {!hideChrome && <Footer />}
    </>
  );
}
