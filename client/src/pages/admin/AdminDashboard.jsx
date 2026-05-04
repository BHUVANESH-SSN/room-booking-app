import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAdminUsers, fetchAdminRooms, fetchAdminBookings } from '../../features/admin/adminSlice';
import { Link } from 'react-router-dom';
import Loader from '../../components/Loader';

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const { users, rooms, bookings, loading } = useSelector(state => state.admin);

  useEffect(() => {
    dispatch(fetchAdminUsers());
    dispatch(fetchAdminRooms());
    dispatch(fetchAdminBookings());
  }, [dispatch]);

  if (loading) return <Loader />;

  const pendingBookings = bookings.filter(b => b.status === 'pending').length;
  const bookedRooms = rooms.filter(r => r.status === 'booked').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-500">Total Users</h3>
          <p className="mt-2 text-4xl font-bold text-indigo-600">{users.length}</p>
          <Link to="/admin/users" className="mt-4 inline-block text-sm text-indigo-500 hover:text-indigo-700">Manage Users &rarr;</Link>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-500">Rooms (Booked/Total)</h3>
          <p className="mt-2 text-4xl font-bold text-green-600">{bookedRooms} / {rooms.length}</p>
          <Link to="/admin/rooms" className="mt-4 inline-block text-sm text-indigo-500 hover:text-indigo-700">Manage Rooms &rarr;</Link>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-500">Pending Approvals</h3>
          <p className="mt-2 text-4xl font-bold text-red-600">{pendingBookings}</p>
          <Link to="/admin/bookings" className="mt-4 inline-block text-sm text-indigo-500 hover:text-indigo-700">Review Bookings &rarr;</Link>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
        <div className="space-x-4">
          <Link to="/admin/rooms" className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">Add New Room</Link>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
