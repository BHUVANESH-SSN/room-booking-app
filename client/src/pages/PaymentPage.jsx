import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { createPaymentIntent, confirmPaymentAmount } from '../features/payment/paymentSlice';
import { fetchMyBookings } from '../features/bookings/bookingsSlice';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_sample');

const CheckoutForm = ({ booking }) => {
  const stripe = useStripe();
  const elements = useElements();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const { clientSecret, loading, error } = useSelector(state => state.payment);
  const [paymentError, setPaymentError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements || !clientSecret) return;

    setPaymentError(null);
    const cardElement = elements.getElement(CardElement);

    const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
      payment_method: { card: cardElement }
    });

    if (stripeError) {
      setPaymentError(stripeError.message);
    } else if (paymentIntent.status === 'succeeded') {
      const res = await dispatch(confirmPaymentAmount({ 
        bookingId: booking.id, 
        paymentIntentId: paymentIntent.id 
      }));
      if (!res.error) {
        navigate('/payment/success');
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
        <div className="flex justify-between items-center mb-2">
          <span>Booking Amount</span>
          <span className="font-semibold text-lg">₹{booking.total_amount}</span>
        </div>
        <div className="flex justify-between items-center mb-2 text-gray-500">
          <span>Taxes & Fees (18%)</span>
          <span>₹{(Number(booking.total_amount) * 0.18).toFixed(2)}</span>
        </div>
        <div className="flex justify-between items-center font-bold text-xl border-t border-gray-300 pt-2 mt-2">
          <span>Total</span>
          <span>₹{(Number(booking.total_amount) * 1.18).toFixed(2)}</span>
        </div>
      </div>

      <div className="p-4 border border-gray-300 rounded-md">
        <CardElement options={{ style: { base: { fontSize: '16px' } } }} />
      </div>

      {paymentError && <div className="text-red-500 text-sm">{paymentError}</div>}
      <ErrorMessage message={error} />

      <button
        type="submit"
        disabled={!stripe || loading}
        className="w-full flex justify-center py-3 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
      >
        {loading ? 'Processing...' : `Pay ₹${(Number(booking.total_amount) * 1.18).toFixed(2)}`}
      </button>
    </form>
  );
};

const PaymentPage = () => {
  const { bookingId } = useParams();
  const dispatch = useDispatch();
  const { myBookings, loading: bookingsLoading } = useSelector(state => state.bookings);
  const { clientSecret, error: intentError } = useSelector(state => state.payment);

  useEffect(() => {
    if (myBookings.length === 0) {
      dispatch(fetchMyBookings());
    }
  }, [dispatch, myBookings.length]);

  const booking = myBookings.find(b => b.id.toString() === bookingId);

  useEffect(() => {
    if (booking && booking.status === 'approved') {
      dispatch(createPaymentIntent(booking.id));
    }
  }, [dispatch, booking]);

  if (bookingsLoading) return <Loader />;
  if (!booking) return <div className="p-8 text-center text-gray-500">Booking not found.</div>;
  if (booking.status !== 'approved') return <div className="p-8 text-center text-red-500">This booking is not available for payment.</div>;

  return (
    <div className="max-w-xl mx-auto px-4 py-12">
      <div className="bg-white shadow rounded-lg px-8 py-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Complete Payment</h2>
        <div className="mb-6">
          <p className="text-gray-500">You are securing Room <strong className="text-gray-900">{booking.room_number}</strong> at {booking.building_name}.</p>
        </div>
        
        <ErrorMessage message={intentError} />
        
        {clientSecret ? (
          <Elements stripe={stripePromise}>
            <CheckoutForm booking={booking} />
          </Elements>
        ) : (
          <Loader />
        )}
      </div>
    </div>
  );
};

export default PaymentPage;