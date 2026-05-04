import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAdminBookings, updateBookingStatusAdmin } from '../../features/admin/adminSlice';
import { downloadReceipt } from '../../features/payment/paymentSlice';
import Loader from '../../components/Loader';
import ErrorMessage from '../../components/ErrorMessage';
import StatusBadge from '../../components/StatusBadge';

const AdminBookings = () => {
  const dispatch = useDispatch();
  const { bookings, loading, error } = useSelector(state => state.admin);
  const [note, setNote] = useState('');

  useEffect(() => {
    dispatch(fetchAdminBookings());
  }, [dispatch]);

  const handleAction = (id, status) => {
    if (status === 'rejected' && !note) {
      alert("Please provide a note for rejection.");
      return;
    }
    dispatch(updateBookingStatusAdmin({ id, status, admin_note: note }));
    setNote('');
  };

  const handleDownloadReceipt = (bookingId) => {
    dispatch(downloadReceipt({ bookingId }));
  };

  if (loading && bookings.length === 0) return <Loader />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Manage Bookings</h1>
      <ErrorMessage message={error} />
      
      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID / Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Room</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {bookings.map(b => (
              <tr key={b.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  <div className="font-bold text-gray-900">#{b.id}</div>
                  <div>In: {new Date(b.check_in).toLocaleDateString()}</div>
                  <div>Out: {new Date(b.check_out).toLocaleDateString()}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {b.user_name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  Room {b.room_number} <br/> {b.building_name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <StatusBadge status={b.status} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  {b.status === 'pending' && (
                    <div className="flex flex-col items-end space-y-2">
                       <input 
                         type="text" 
                         placeholder="Rejection Note..." 
                         className="border rounded px-2 py-1 text-sm outline-none"
                         onChange={(e) => setNote(e.target.value)}
                       />
                       <div className="space-x-2">
                         <button onClick={() => handleAction(b.id, 'approved')} className="text-green-600 hover:text-green-900 font-bold bg-green-50 px-2 py-1 rounded">Approve</button>
                         <button onClick={() => handleAction(b.id, 'rejected')} className="text-red-600 hover:text-red-900 font-bold bg-red-50 px-2 py-1 rounded">Reject</button>
                       </div>
                    </div>
                  )}
                  {b.status === 'paid' && (
                    <button
                      onClick={() => handleDownloadReceipt(b.id)}
                      className="text-blue-600 hover:text-blue-900 bg-blue-50 px-3 py-1 rounded"
                    >
                      Download Receipt
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {bookings.length === 0 && (
              <tr><td colSpan="5" className="px-6 py-4 text-center text-gray-500">No bookings found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminBookings;
