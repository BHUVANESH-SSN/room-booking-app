import React from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import VIPBadge from './VIPBadge';

const RoomCard = ({ room }) => {
  return (
    <div className="bg-white overflow-hidden shadow rounded-lg border border-gray-200">
      <div className="p-5">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center space-x-2">
              <span>Room {room.room_number}</span>
              {room.is_vip ? <VIPBadge /> : null}
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">
              {room.building_name} • Floor {room.floor} • {room.type.charAt(0).toUpperCase() + room.type.slice(1)}
            </p>
          </div>
          <StatusBadge status={room.status} />
        </div>
        <div className="mt-4">
          <span className="text-2xl font-bold text-gray-900">₹{room.price_per_night}</span>
          <span className="text-gray-500 text-sm"> / night</span>
        </div>
      </div>
      <div className="bg-gray-50 px-5 py-3 flex space-x-3">
        <Link 
          to={`/rooms/${room.id}`}
          className="flex-1 text-center bg-white border border-gray-300 rounded-md shadow-sm py-2 px-4 inline-flex justify-center text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          View Details
        </Link>
        {room.status !== 'booked' && (
          <Link 
            to={`/book/${room.id}`}
            className="flex-1 text-center border border-transparent rounded-md shadow-sm py-2 px-4 inline-flex justify-center text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
          >
            Book Now
          </Link>
        )}
      </div>
    </div>
  );
};

export default RoomCard;