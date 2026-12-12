# Event Ticket Booking System

A full-stack web application that allows users to discover events, book tickets, and manage their bookings. Administrators can create and manage events, update event details, and add available seats.

## Features

### User Features
- User registration and login.
- Browse upcoming events.
- Search events by name, venue, category, or event code.
- Book tickets by selecting a quantity.
- View personal booking history.
- Cancel eligible bookings.
- View booking status and total price.

### Admin Features
- Create new events.
- Update event details.
- Delete events.
- Add seats to existing events.
- Manage event availability.

### Backend Features
- RESTful API using Node.js and Express.
- MongoDB database with Mongoose.
- JWT-based authentication.
- Password hashing using bcrypt.
- Role-based authorization for administrators.
- Input validation and error handling.
- Transactional booking cancellation and seat restoration.

## Technology Stack

**Frontend**
- React
- TypeScript
- HTML and CSS
- Tailwind CSS
- Axios
- React Router

**Backend**
- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose
- JWT
- bcrypt

**Testing**
- Jest
- Supertest

**Version Control**
- Git and GitHub

## Project Structure

```text
event-ticket-booking/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── tests/
│   │   └── validators/
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── types/
│   └── package.json
├── prompts/
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites
- Node.js
- npm
- MongoDB Atlas account or MongoDB instance
- Git

### 1. Clone the repository

```bash
git clone https://github.com/pawan0171/event-ticket-booking.gitcd event-ticket-booking
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
```

Do not commit your actual `.env` file or share your secrets.

Start the backend development server:

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Running Tests

From the backend directory:

```bash
npm test
```

To build the backend:

```bash
npm run build
```

To build the frontend:

```bash
cd frontend
npm run build
```

## Booking Business Rules

- Event codes must be unique.
- Ticket quantity must be a positive integer.
- Users cannot book more tickets than are available.
- Events that have already started cannot be booked.
- Booking records store ticket quantity, total price, booking date, and status.
- Only the booking owner can cancel a booking.
- A booking cannot be cancelled more than once.
- Cancellation is allowed only before the event starts.
- Cancelled tickets are returned to event availability.

## Testing Summary

The backend test suite contains 95 passing tests across 13 test suites, covering validation, services, routes, authentication, and authorization.

The application was also manually tested for registration, login, event management, ticket booking, booking history, cancellation, and seat restoration.

## My AI Usage

I used ChatGPT as a supporting learning tool during the development of this project.

My use of AI focused on:
- Understanding technical concepts and resolving development errors.
- Getting guidance on test-driven development and test case coverage.
- Reviewing implementation approaches and improving code quality.
- Troubleshooting TypeScript, React, Express, and MongoDB issues.

I independently worked through the implementation, ran the application, tested the API and frontend workflows, and verified the results.

AI suggestions were treated as guidance rather than blindly copied. I reviewed and tested the changes to understand how they worked.

**Reflection:** This project helped me strengthen my understanding of full-stack development, backend API design, authentication, database operations, React, and test-driven development. Using AI as a supporting tool helped me learn and troubleshoot while taking responsibility for the final implementation.

## Author

**Project:** Event Ticket Booking System  
**Purpose:** Incubyte Technical Assessment
