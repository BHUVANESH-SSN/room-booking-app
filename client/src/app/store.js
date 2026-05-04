import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import roomsReducer from '../features/rooms/roomsSlice';
import bookingsReducer from '../features/bookings/bookingsSlice';
import adminReducer from '../features/admin/adminSlice';
import paymentReducer from '../features/payment/paymentSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    rooms: roomsReducer,
    bookings: bookingsReducer,
    admin: adminReducer,
    payment: paymentReducer,
  },
});