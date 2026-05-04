import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchRoomById } from '../features/rooms/roomsSlice';
import { createBooking, clearBookingNotifications } from '../features/bookings/bookingsSlice';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';

const BookingForm = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const { selectedRoom: room, loading: roomLoading } = useSelector(state => state.rooms);
  const { loading: bookingLoading, error, successMessage } = useSelector(state => state.bookings);

  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // default dates setup
  useEffect(() => {
    dispatch(fetchRoomById(id));
    return () => dispatch(clearBookingNotifications());
  }, [dispatch, id]);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => navigate('/dashboard'), 2000);
      return () => clearTimeout(timer);
    }
  }, [successMessage, navigate]);

  if (roomLoading) return <Loader />;
  if (!room) return <div className="p-8 text-center">Room details not found.</div>;

  const calculateTotal = () => {
    if (!checkIn || !checkOut) return 0;
    const diff = new Date(checkOut) - new Date(checkIn);
    const nights = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return nights > 0 ? nights * room.price_per_night : 0;
  };

  const handleBooking = (e) => {
    e.preventDefault();
    if (submitted) return;
    setSubmitted(true);
    dispatch(createBooking({
      room_id: room.id,
      check_in: checkIn,
      check_out: checkOut
    })).then((result) => {
      if (result.error) setSubmitted(false);
    });
  };

  const total = calculateTotal();
  const nightsCount = total / room.price_per_night;

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <div className="bg-white shadow sm:rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Request Booking for Room {room.room_number}</h3>
          
          {successMessage && <div className="mb-4 bg-green-50 p-4 border border-green-200 text-green-700 rounded-md">{successMessage} Redirecting...</div>}
          <ErrorMessage message={error} />

          <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-md">
            <p><strong>Building:</strong> {room.building_name}</p>
            <p><strong>Type:</strong> <span className="capitalize">{room.type}</span></p>
            <p><strong>Price:</strong> ₹{room.price_per_night} / night</p>
          </div>

          <form onSubmit={handleBooking} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">Check-in Date</label>
                <input 
                  type="date" 
                  value={checkIn}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={e => setCheckIn(e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Check-out Date</label>
                <input 
                  type="date" 
                  value={checkOut}
                  min={checkIn || new Date().toISOString().split('T')[0]}
                  onChange={e => setCheckOut(e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  required
                />
              </div>
            </div>

            {total > 0 && (
              <div className="border-t border-gray-200 pt-4">
                <div className="flex justify-between items-center text-lg">
                  <span className="font-medium text-gray-500">Summary ({nightsCount} nights)</span>
                  <span className="font-bold text-gray-900">₹{total}</span>
                </div>
              </div>
            )}

            <button 
              type="submit" 
              disabled={bookingLoading || submitted || total <= 0}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400"
            >
              {bookingLoading || submitted ? 'Submitting Request...' : 'Confirm Request'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BookingForm;
