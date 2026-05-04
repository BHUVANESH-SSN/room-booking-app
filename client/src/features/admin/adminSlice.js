import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/axios';

export const fetchAdminBookings = createAsyncThunk('admin/fetchAdminBookings', async (status, { rejectWithValue }) => {
  try {
    const response = await api.get(`/admin/bookings${status && status !== 'all' ? `?status=${status}` : ''}`);
    return response.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch bookings');
  }
});

export const updateBookingStatusAdmin = createAsyncThunk('admin/updateBookingStatusAdmin', async ({ id, status, admin_note }, { rejectWithValue }) => {
  try {
    await api.patch(`/admin/bookings/${id}/${status === 'approved' ? 'approve' : 'reject'}`, { admin_note });
    return { id, status, admin_note };
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update booking status');
  }
});

export const fetchAdminUsers = createAsyncThunk('admin/fetchAdminUsers', async (_, { rejectWithValue }) => {
  try {
    const response = await api.get('/admin/users');
    return response.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch users');
  }
});

export const updateUserRole = createAsyncThunk('admin/updateUserRole', async ({ id, role }, { rejectWithValue }) => {
  try {
    await api.patch(`/admin/users/${id}/role`, { role });
    return { id, role };
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update user role');
  }
});

export const fetchAdminRooms = createAsyncThunk('admin/fetchAdminRooms', async (_, { rejectWithValue }) => {
  try {
    const response = await api.get('/rooms');
    return response.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch rooms for admin');
  }
});

export const createRoomAdmin = createAsyncThunk('admin/createRoomAdmin', async (roomData, { rejectWithValue }) => {
  try {
    const response = await api.post('/admin/rooms', roomData);
    return response.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to create room');
  }
});

export const toggleVIPAdmin = createAsyncThunk('admin/toggleVIPAdmin', async ({ id, is_vip }, { rejectWithValue }) => {
  try {
    await api.patch(`/admin/rooms/${id}`, { is_vip });
    return { id, is_vip };
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to toggle VIP status');
  }
});

const initialState = {
  bookings: [],
  users: [],
  rooms: [],
  loading: false,
  error: null,
};

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminBookings.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchAdminBookings.fulfilled, (state, action) => { state.loading = false; state.bookings = action.payload; })
      .addCase(fetchAdminBookings.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      
      .addCase(fetchAdminUsers.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchAdminUsers.fulfilled, (state, action) => { state.loading = false; state.users = action.payload; })
      .addCase(fetchAdminUsers.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(fetchAdminRooms.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchAdminRooms.fulfilled, (state, action) => { state.loading = false; state.rooms = action.payload; })
      .addCase(fetchAdminRooms.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(createRoomAdmin.fulfilled, (state, action) => { state.rooms.push(action.payload); })
      
      .addCase(toggleVIPAdmin.fulfilled, (state, action) => {
        const room = state.rooms.find(r => r.id === action.payload.id);
        if (room) { room.is_vip = action.payload.is_vip; }
      })
      
      .addCase(updateBookingStatusAdmin.fulfilled, (state, action) => {
        const booking = state.bookings.find(b => b.id === action.payload.id);
        if (booking) { 
          booking.status = action.payload.status; 
          booking.admin_note = action.payload.admin_note; 
        }
      })
      
      .addCase(updateUserRole.fulfilled, (state, action) => {
        const user = state.users.find(u => u.id === action.payload.id);
        if (user) { user.role = action.payload.role; }
      });
  }
});

export default adminSlice.reducer;
