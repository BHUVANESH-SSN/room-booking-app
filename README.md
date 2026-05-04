# Room Booking System Prototype

A full-stack React, Redux, Node.js, Express, and MySQL application representing a complete production-quality Room Booking and Management system.

## Features
- **Authentication**: JWT-based auth with automatic role loading (Admin, User, VIP).
- **Room Management**: Search and filter by type, price, and building. Status tracking (available, booked, maintenance). VIP-only rooms are dynamically assigned access.
- **Booking Rules**: Date calculations, multi-step booking life-cycle (pending -> approved -> paid -> completed). Admin approval process to reject or verify bookings.
- **Payment & Invoicing**: Automated Stripe Payment integration with test-mode flows. PDF Receipt generation securely written and stored onto the server, easily downloadable.
- **Redux State Management**: Highly normalized RTK integration for Rooms, Bookings, Orders, Admin data.

## Requirements
- Node.js v14+
- MySQL v8.0+

## Installation

### 1. Database Setup
```sql
CREATE DATABASE room_booking_react;
```
Configure your `/server/.env` based on the `.env.example` logic provided in the setup.

### 2. Backend Operations
```bash
cd server
npm install
node seed.js      # Populates DB with Users and ~60+ robust Room records
npm run dev       # Starts server on port 5000
```
*Note*: `seed.js` prints the default credentials generated in the console.

### 3. Frontend Operations
```bash
cd client
npm install
npm run dev       # Starts Vite React dev server usually on port 5173
```

## Default Testing Credentials (via Seed)
- **Admin**: admin@rooms.com / Admin@123
- **User**: user@rooms.com / User@1234
- **VIP**: vip@rooms.com / Vip@1234

## Tech Stack
- **Frontend**: React 18, React Router v6, Redux Toolkit, Tailwind CSS, Stripe React, Axios
- **Backend**: Node.js, Express.js, MySQL2, JSONWebToken, Bcrypt, Stripe Node, PDFKit

Developed entirely for prototyping the full deployment of a comprehensive booking domain.
