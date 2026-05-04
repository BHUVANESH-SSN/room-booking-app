import React, { useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchRoomById, clearRoomError } from '../features/rooms/roomsSlice';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import VIPBadge from '../components/VIPBadge';
import StatusBadge from '../components/StatusBadge';

const RoomDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { selectedRoom: room, loading, error } = useSelector(state => state.rooms);

  useEffect(() => {
    dispatch(fetchRoomById(id));
    return () => dispatch(clearRoomError());
  }, [dispatch, id]);

  if (loading) return <Loader />;
  if (error) return <div className="p-8"><ErrorMessage message={error} /></div>;
  if (!room) return <div className="p-8 text-center text-gray-500">Room not found</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:px-6 flex justify-between items-center bg-gray-50">
          <div>
            <h3 className="text-2xl leading-6 font-bold text-gray-900 flex items-center space-x-3">
              <span>Room {room.room_number}</span>
              {room.is_vip && <VIPBadge />}
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">{room.building_name}</p>
          </div>
          <StatusBadge status={room.status} />
        </div>
        <div className="border-t border-gray-200 px-4 py-5 sm:p-0">
          <dl className="sm:divide-y sm:divide-gray-200">
            <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Price per night</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2 text-xl font-bold">₹{room.price_per_night}</dd>
            </div>
            <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Room Type</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2 capitalize">{room.type}</dd>
            </div>
            <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Floor Segment</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">Floor {room.floor}</dd>
            </div>
            <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Description</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {room.description || "Spacious and well-furnished room with modern amenities, perfect for your stay."}
              </dd>
            </div>
          </dl>
        </div>
        <div className="px-4 py-5 sm:px-6 bg-gray-50 text-right space-x-3">
          <button onClick={() => navigate(-1)} className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50">
            Go Back
          </button>
          {room.status !== 'booked' ? (
            <Link to={`/book/${room.id}`} className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700">
              Proceed to Book
            </Link>
          ) : (
            <span className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-400 cursor-not-allowed">
              Currently Unavailable
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoomDetail;