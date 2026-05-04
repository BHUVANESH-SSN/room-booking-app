import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/axios';

export const createPaymentIntent = createAsyncThunk('payment/createIntent', async (bookingId, { rejectWithValue }) => {
  try {
    const response = await api.post(`/payments/create-intent/${bookingId}`);
    return response.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to initialize payment');
  }
});

export const confirmPaymentAmount = createAsyncThunk('payment/confirm', async ({ bookingId, paymentIntentId }, { rejectWithValue }) => {
  try {
    const response = await api.post(`/payments/confirm/${bookingId}`, { paymentIntentId });
    return response.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Payment confirmation failed');
  }
});

export const downloadReceipt = createAsyncThunk('payment/downloadReceipt', async ({ bookingId, receiptFilename }, { rejectWithValue }) => {
  try {
    const response = await api.get(`/payments/receipt/${bookingId}`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', receiptFilename || `receipt_${bookingId}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.parentNode.removeChild(link);
    return true;
  } catch {
    return rejectWithValue('Failed to download receipt');
  }
});

const initialState = {
  clientSecret: null,
  transactionId: null,
  receiptUrl: null,
  receiptNumber: null,
  grandTotal: null,
  loading: false,
  error: null,
};

const paymentSlice = createSlice({
  name: 'payment',
  initialState,
  reducers: {
    resetPaymentState: (state) => {
      state.clientSecret = null;
      state.transactionId = null;
      state.receiptUrl = null;
      state.receiptNumber = null;
      state.grandTotal = null;
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(createPaymentIntent.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(createPaymentIntent.fulfilled, (state, action) => { state.loading = false; state.clientSecret = action.payload.clientSecret; })
      .addCase(createPaymentIntent.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(confirmPaymentAmount.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(confirmPaymentAmount.fulfilled, (state, action) => { 
        state.loading = false; 
        state.transactionId = action.payload.transactionId;
        state.receiptUrl = action.payload.receiptUrl;
        state.receiptNumber = action.payload.receiptNumber;
        state.grandTotal = action.payload.grandTotal;
      })
      .addCase(confirmPaymentAmount.rejected, (state, action) => { state.loading = false; state.error = action.payload; });
  }
});

export const { resetPaymentState } = paymentSlice.actions;
export default paymentSlice.reducer;
