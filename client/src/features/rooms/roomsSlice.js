import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/axios';

export const fetchRooms = createAsyncThunk('rooms/fetchAll', async (filters = {}, { rejectWithValue }) => {
  try {
    const { building_id, type } = filters;
    let query = '';
    const params = new URLSearchParams();
    if (building_id) params.append('building_id', building_id);
    if (type) params.append('type', type);
    if (params.toString()) query = `?${params.toString()}`;
    
    const response = await api.get(`/rooms${query}`);
    return response.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch rooms');
  }
});

export const fetchRoomById = createAsyncThunk('rooms/fetchById', async (id, { rejectWithValue }) => {
  try {
    const response = await api.get(`/rooms/${id}`);
    return response.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch room details');
  }
});

const initialState = {
  rooms: [],
  selectedRoom: null,
  loading: false,
  error: null,
};

const roomsSlice = createSlice({
  name: 'rooms',
  initialState,
  reducers: {
    clearRoomError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRooms.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchRooms.fulfilled, (state, action) => { state.loading = false; state.rooms = action.payload; })
      .addCase(fetchRooms.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(fetchRoomById.pending, (state) => { state.loading = true; state.error = null; state.selectedRoom = null; })
      .addCase(fetchRoomById.fulfilled, (state, action) => { state.loading = false; state.selectedRoom = action.payload; })
      .addCase(fetchRoomById.rejected, (state, action) => { state.loading = false; state.error = action.payload; });
  }
});

export const { clearRoomError } = roomsSlice.actions;
export default roomsSlice.reducer;