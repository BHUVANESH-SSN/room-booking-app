import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="bg-white">
      {/* Hero Section */}
      <div className="relative bg-gray-900 border-b border-gray-800">
        <div className="absolute inset-0">
          <img
            className="w-full h-full object-cover"
            src="https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-1.2.1&auto=format&fit=crop&w=1920&q=80"
            alt="Hotel"
          />
          <div className="absolute inset-0 bg-gray-900 opacity-70" aria-hidden="true"></div>
        </div>
        <div className="relative max-w-7xl mx-auto py-24 px-4 sm:py-32 sm:px-6 lg:px-8 flex flex-col items-center text-center">
          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Luxury Stay & Comfort
          </h1>
          <p className="mt-6 text-xl text-gray-300 max-w-3xl">
            Experience comfortable campus accommodation across our premium buildings, with special VIP rooms available only to authorized users.
          </p>
          <div className="mt-10">
            <Link to="/rooms" className="bg-indigo-600 border border-transparent rounded-md shadow px-8 py-3 text-base font-medium text-white hover:bg-indigo-700">
              Browse Rooms
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="bg-indigo-800">
        <div className="max-w-7xl mx-auto py-12 px-4 sm:py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
              Trusted by thousands of guests
            </h2>
          </div>
          <dl className="mt-10 text-center sm:max-w-3xl sm:mx-auto sm:grid sm:grid-cols-3 sm:gap-8">
            <div className="flex flex-col">
              <dt className="order-2 mt-2 text-lg leading-6 font-medium text-indigo-200">Total Rooms</dt>
              <dd className="order-1 text-5xl font-extrabold text-white">65</dd>
            </div>
            <div className="flex flex-col mt-10 sm:mt-0">
              <dt className="order-2 mt-2 text-lg leading-6 font-medium text-indigo-200">Buildings</dt>
              <dd className="order-1 text-5xl font-extrabold text-white">2</dd>
            </div>
            <div className="flex flex-col mt-10 sm:mt-0">
              <dt className="order-2 mt-2 text-lg leading-6 font-medium text-indigo-200">Room Types</dt>
              <dd className="order-1 text-5xl font-extrabold text-white">3</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* How it works */}
      <div className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:py-24 lg:px-8 border-b border-gray-200">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-extrabold text-gray-900">How it works</h2>
        </div>
        <div className="mt-12 grid grid-cols-1 gap-10 sm:grid-cols-3">
          <div className="text-center">
            <div className="flex items-center justify-center h-16 w-16 rounded-md bg-indigo-500 text-white mx-auto text-2xl font-bold">1</div>
            <h3 className="mt-6 text-lg font-medium text-gray-900">Browse</h3>
            <p className="mt-2 text-base text-gray-500">Filter and find the perfect standard, deluxe, or VIP room. VIP rooms appear only for authorized users.</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center h-16 w-16 rounded-md bg-indigo-500 text-white mx-auto text-2xl font-bold">2</div>
            <h3 className="mt-6 text-lg font-medium text-gray-900">Request</h3>
            <p className="mt-2 text-base text-gray-500">Select dates and submit a booking request for admin approval.</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center h-16 w-16 rounded-md bg-indigo-500 text-white mx-auto text-2xl font-bold">3</div>
            <h3 className="mt-6 text-lg font-medium text-gray-900">Pay</h3>
            <p className="mt-2 text-base text-gray-500">Once approved, securely pay online to confirm your stay.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
