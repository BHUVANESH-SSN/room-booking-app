import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../features/auth/authSlice';

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center">
              <span className="text-xl font-bold text-indigo-600">🏨 HotelBooking</span>
            </Link>
          </div>
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <span className="text-gray-700 mr-2">
                  Hello, {user?.name}
                  {user?.role === 'admin' && <span className="ml-2 px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">Admin</span>}
                  {user?.role === 'vip' && <span className="ml-2 px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">VIP</span>}
                </span>

                {user?.role === 'admin' ? (
                  <>
                    <Link to="/admin" className="text-gray-600 hover:text-indigo-600">Dashboard</Link>
                    <Link to="/admin/bookings" className="text-gray-600 hover:text-indigo-600">Bookings</Link>
                    <Link to="/admin/rooms" className="text-gray-600 hover:text-indigo-600">Rooms</Link>
                    <Link to="/admin/users" className="text-gray-600 hover:text-indigo-600">Users</Link>
                  </>
                ) : (
                  <>
                    <Link to="/rooms" className="text-gray-600 hover:text-indigo-600">Browse Rooms</Link>
                    <Link to="/dashboard" className="text-gray-600 hover:text-indigo-600">My Dashboard</Link>
                  </>
                )}
                
                <button onClick={handleLogout} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-600 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium">Login</Link>
                <Link to="/register" className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium">Register</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;