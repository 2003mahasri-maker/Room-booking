import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SettingsProvider } from './context/SettingsContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import WhatsAppButton from './components/WhatsAppButton';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import About from './pages/About';
import Rooms from './pages/Rooms';
import RoomDetails from './pages/RoomDetails';
import Booking from './pages/Booking';
import Gallery from './pages/Gallery';
import Offers from './pages/Offers';
import Reviews from './pages/Reviews';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import UserDashboard from './pages/UserDashboard';

import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageRooms from './pages/admin/ManageRooms';
import ManageBookings from './pages/admin/ManageBookings';
import ManageCustomers from './pages/admin/ManageCustomers';
import ManageServices from './pages/admin/ManageServices';
import ManagePackages from './pages/admin/ManagePackages';
import ManageGallery from './pages/admin/ManageGallery';
import ManageReviews from './pages/admin/ManageReviews';
import ManageEnquiries from './pages/admin/ManageEnquiries';
import Settings from './pages/admin/Settings';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function PublicLayout({ children }) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SettingsProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            {/* Public & Customer Pages */}
            <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
            <Route path="/about" element={<PublicLayout><About /></PublicLayout>} />
            <Route path="/rooms" element={<PublicLayout><Rooms /></PublicLayout>} />
            <Route path="/rooms/:id" element={<PublicLayout><RoomDetails /></PublicLayout>} />
            <Route path="/booking" element={<PublicLayout><Booking /></PublicLayout>} />
            <Route path="/gallery" element={<PublicLayout><Gallery /></PublicLayout>} />
            <Route path="/offers" element={<PublicLayout><Offers /></PublicLayout>} />
            <Route path="/reviews" element={<PublicLayout><Reviews /></PublicLayout>} />
            <Route path="/contact" element={<PublicLayout><Contact /></PublicLayout>} />
            <Route path="/login" element={<PublicLayout><Login /></PublicLayout>} />
            <Route path="/register" element={<PublicLayout><Register /></PublicLayout>} />
            <Route path="/forgot-password" element={<PublicLayout><ForgotPassword /></PublicLayout>} />
            <Route path="/reset-password/:token" element={<PublicLayout><ForgotPassword /></PublicLayout>} />
            <Route
              path="/dashboard"
              element={
                <PublicLayout>
                  <ProtectedRoute>
                    <UserDashboard />
                  </ProtectedRoute>
                </PublicLayout>
              }
            />

            {/* Separate Admin Dashboard Suite */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute adminOnly>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="rooms" element={<ManageRooms />} />
              <Route path="bookings" element={<ManageBookings />} />
              <Route path="customers" element={<ManageCustomers />} />
              <Route path="services" element={<ManageServices />} />
              <Route path="packages" element={<ManagePackages />} />
              <Route path="gallery" element={<ManageGallery />} />
              <Route path="reviews" element={<ManageReviews />} />
              <Route path="enquiries" element={<ManageEnquiries />} />
              <Route path="settings" element={<Settings />} />
            </Route>

            <Route path="*" element={<PublicLayout><Home /></PublicLayout>} />
          </Routes>
        </BrowserRouter>
      </SettingsProvider>
    </AuthProvider>
  );
}
