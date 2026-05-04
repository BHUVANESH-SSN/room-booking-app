import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyBookings } from '../features/bookings/bookingsSlice';
import { downloadReceipt } from '../features/payment/paymentSlice';
import { Link } from 'react-router-dom';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import StatusBadge from '../components/StatusBadge';

const UserDashboard = () => {
  const dispatch = useDispatch();
  const { myBookings, loading, error } = useSelector(state => state.bookings);

  useEffect(() => {
    dispatch(fetchMyBookings());
  }, [dispatch]);

  const handleDownload = (bookingId) => {
    dispatch(downloadReceipt({ bookingId }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">My Dashboard</h1>

      <ErrorMessage message={error} />
      
      {loading ? (
        <Loader />
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <div className="px-4 py-5 sm:px-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">Booking History</h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">Track and manage your room requests and payments.</p>
          </div>
          <div className="border-t border-gray-200">
            {myBookings?.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                You have no bookings yet. <Link to="/rooms" className="text-indigo-600 font-bold ml-1">Browse Rooms</Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Room</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Building</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dates</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {myBookings?.map(booking => (
                      <tr key={booking.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {booking.room_number} <span className="text-gray-400 font-normal">({booking.room_type})</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {booking.building_name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(booking.check_in).toLocaleDateString()} - <br/>
                          {new Date(booking.check_out).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          ₹{booking.total_amount}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <StatusBadge status={booking.status} />
                          {booking.status === 'rejected' && booking.admin_note && (
                            <p className="text-xs text-red-500 mt-1">Note: {booking.admin_note}</p>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          {booking.status === 'approved' && (
                            <Link to={`/payment/${booking.id}`} className="text-indigo-600 hover:text-indigo-900 bg-indigo-50 px-3 py-1 rounded">
                              Pay Now
                            </Link>
                          )}
                          {booking.status === 'paid' && (
                            <button 
                              onClick={() => handleDownload(booking.id)}
                              className="text-blue-600 hover:text-blue-900 bg-blue-50 px-3 py-1 rounded cursor-pointer"
                            >
                              ⬇ Download Receipt
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;