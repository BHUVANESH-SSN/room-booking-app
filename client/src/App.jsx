import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useSelector } from 'react-redux';

// Components
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';
import AdminRoute from './components/AdminRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import RoomBrowser from './pages/RoomBrowser';
import RoomDetail from './pages/RoomDetail';
import BookingForm from './pages/BookingForm';
import UserDashboard from './pages/UserDashboard';
import PaymentPage from './pages/PaymentPage';
import PaymentSuccess from './pages/PaymentSuccess';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminBookings from './pages/admin/AdminBookings';
import AdminRooms from './pages/admin/AdminRooms';
import AdminUsers from './pages/admin/AdminUsers';

function App() {
  const { loading } = useSelector((state) => state.auth);


  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <Router>
      <div className="min-h-screen bg-gray-100 font-sans">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/rooms" element={<RoomBrowser />} />
            <Route path="/rooms/:id" element={<RoomDetail />} />

            {/* Protected Routes */}
            <Route element={<PrivateRoute />}>
              <Route path="/book/:id" element={<BookingForm />} />
              <Route path="/dashboard" element={<UserDashboard />} />
              <Route path="/payment/:bookingId" element={<PaymentPage />} />
              <Route path="/payment/success" element={<PaymentSuccess />} />
            </Route>

            {/* Admin Routes */}
            <Route element={<AdminRoute />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/bookings" element={<AdminBookings />} />
              <Route path="/admin/rooms" element={<AdminRooms />} />
              <Route path="/admin/users" element={<AdminUsers />} />
            </Route>
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
