import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchRooms } from '../features/rooms/roomsSlice';
import RoomCard from '../components/RoomCard';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';

const RoomBrowser = () => {
  const dispatch = useDispatch();
  const { rooms, loading, error } = useSelector(state => state.rooms);
  const { user } = useSelector(state => state.auth);
  const isVipOrAdmin = user?.role === 'admin' || user?.role === 'vip';

  const [filters, setFilters] = useState({ building_id: '', type: '', search: '' });

  useEffect(() => {
    dispatch(fetchRooms({ building_id: filters.building_id, type: filters.type }));
  }, [dispatch, filters.building_id, filters.type]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const filteredRooms = rooms.filter(room => 
    room.room_number.toLowerCase().includes(filters.search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Sidebar Filters */}
        <div className="w-full md:w-64 flex-shrink-0 space-y-6">
          <div className="bg-white p-5 shadow rounded-lg border border-gray-200">
            <h3 className="font-medium text-gray-900 mb-4">Search & Filters</h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-700">Search Room Number</label>
                <input 
                  type="text" 
                  name="search"
                  value={filters.search}
                  onChange={handleFilterChange}
                  placeholder="e.g. A101"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                />
              </div>

              <div>
                <label className="text-sm text-gray-700">Building</label>
                <select 
                  name="building_id" 
                  value={filters.building_id} 
                  onChange={handleFilterChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                >
                  <option value="">All Buildings</option>
                  <option value="1">Building A</option>
                  <option value="2">Building B</option>
                </select>
              </div>

              <div>
                <label className="text-sm text-gray-700">Room Type</label>
                <select 
                  name="type" 
                  value={filters.type} 
                  onChange={handleFilterChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                >
                  <option value="">All Types</option>
                  <option value="standard">Standard</option>
                  <option value="deluxe">Deluxe</option>
                  {isVipOrAdmin && <option value="vip">VIP Suite</option>}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Room Grid */}
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Available Rooms</h2>
          
          <ErrorMessage message={error} />
          
          {loading ? (
            <Loader />
          ) : (
            <>
              {filteredRooms.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-lg shadow">
                  <h3 className="text-lg text-gray-500">No rooms match your filters.</h3>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredRooms.map(room => (
                    <RoomCard key={room.id} room={room} />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoomBrowser;