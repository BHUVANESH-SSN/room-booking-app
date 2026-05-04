import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAdminRooms, createRoomAdmin, toggleVIPAdmin } from '../../features/admin/adminSlice';
import Loader from '../../components/Loader';
import ErrorMessage from '../../components/ErrorMessage';
import StatusBadge from '../../components/StatusBadge';
import VIPBadge from '../../components/VIPBadge';

const AdminRooms = () => {
  const dispatch = useDispatch();
  const { rooms, loading, error } = useSelector(state => state.admin);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    room_number: '', building_name: '', type: 'standard', 
    price_per_night: '', floor: 1, is_vip: false, description: ''
  });

  useEffect(() => {
    dispatch(fetchAdminRooms());
  }, [dispatch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(createRoomAdmin(formData)).then(() => {
      setShowForm(false);
      setFormData({
        room_number: '', building_name: '', type: 'standard', 
        price_per_night: '', floor: 1, is_vip: false, description: ''
      });
    });
  };

  const handleToggleVIP = (id, currentStatus) => {
    dispatch(toggleVIPAdmin({ id, is_vip: !currentStatus }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Manage Rooms</h1>
        <button onClick={() => setShowForm(!showForm)} className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">
          {showForm ? 'Cancel' : 'Add New Room'}
        </button>
      </div>

      <ErrorMessage message={error} />

      {showForm && (
        <div className="bg-gray-50 p-6 rounded-lg mb-8 border border-gray-200">
          <h2 className="text-xl font-bold mb-4">Add Room</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input type="text" placeholder="Room Number" required className="border p-2 rounded" value={formData.room_number} onChange={e => setFormData({...formData, room_number: e.target.value})} />
            <input type="text" placeholder="Building Name" required className="border p-2 rounded" value={formData.building_name} onChange={e => setFormData({...formData, building_name: e.target.value})} />
            <select className="border p-2 rounded" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
              <option value="standard">Standard</option>
              <option value="deluxe">Deluxe</option>
              <option value="vip">VIP</option>
            </select>
            <input type="number" placeholder="Price per night" required className="border p-2 rounded" value={formData.price_per_night} onChange={e => setFormData({...formData, price_per_night: e.target.value})} />
            <input type="number" placeholder="Floor" required className="border p-2 rounded" value={formData.floor} onChange={e => setFormData({...formData, floor: e.target.value})} />
            <label className="flex items-center space-x-2">
              <input type="checkbox" checked={formData.is_vip} onChange={e => setFormData({...formData, is_vip: e.target.checked})} />
              <span>Is VIP?</span>
            </label>
            <textarea placeholder="Description" className="border p-2 rounded md:col-span-2" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
            <div className="md:col-span-2">
              <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded">Save Room</button>
            </div>
          </form>
        </div>
      )}

      {loading && !showForm ? <Loader /> : (
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Details</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type / Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">VIP Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {rooms.map(r => (
                <tr key={r.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-bold">Room {r.room_number}</div>
                    <div className="text-sm text-gray-500">{r.building_name} (Floor {r.floor})</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="capitalize">{r.type}</div>
                    <div className="text-sm text-gray-500">₹{r.price_per_night}/night</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {r.is_vip ? <VIPBadge /> : <span className="text-gray-400">Regular</span>}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                    <button onClick={() => handleToggleVIP(r.id, r.is_vip)} className="text-indigo-600 hover:text-indigo-900 border border-indigo-200 rounded px-3 py-1">
                      Toggle VIP
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminRooms;
