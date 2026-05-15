# Event Management System - Complete Guide

## Overview
A modern, full-stack event management platform with ticket creation, sales, and purchasing capabilities.

## Features

### Backend Features
- **Event Management**: Create, read, update, and delete events
- **Ticket System**: Multiple ticket types per event (General, VIP, Early Bird, Student)
- **Purchase System**: Buy tickets with quantity management
- **Sales Analytics**: Track revenue, tickets sold, and transactions
- **Authorization**: Event owners can manage their events and tickets
- **Real-time Inventory**: Automatic ticket quantity updates on purchase/cancellation

### Frontend Features
- **Modern UI**: Gradient designs with glassmorphism effects
- **Event Discovery**: Browse and filter events by category
- **Event Details**: View comprehensive event information and available tickets
- **Create Events**: User-friendly event creation form
- **Manage Events**: Dashboard for event owners with ticket management and sales analytics
- **Purchase Flow**: Smooth ticket purchasing experience with modal
- **My Tickets**: View all purchased tickets with cancellation option
- **Profile Tabs**: Separate tabs for profile info and user's created events

## Database Schema

### EventOwner (User)
- id, fullName, email, phone, password, username
- isVerified, otp, otpExpiry
- Relations: events[], purchases[]

### Event
- id, title, description, category, location
- startDate, endDate, image, status
- ownerId (FK to EventOwner)
- Relations: owner, tickets[]

### Ticket
- id, name, description, price, quantity, sold, type
- eventId (FK to Event)
- Relations: event, purchases[]

### Purchase
- id, quantity, totalPrice, status, purchaseDate
- ticketId (FK to Ticket)
- buyerId (FK to EventOwner)
- Relations: ticket, buyer

## API Endpoints

### Events
- `POST /api/events` - Create event (authenticated)
- `GET /api/events` - Get all events (with optional category filter)
- `GET /api/events/:id` - Get event by ID
- `GET /api/events/my-events` - Get user's events (authenticated)
- `PUT /api/events/:id` - Update event (authenticated, owner only)
- `DELETE /api/events/:id` - Delete event (authenticated, owner only)

### Tickets
- `POST /api/tickets` - Create ticket (authenticated, event owner only)
- `GET /api/tickets/event/:eventId` - Get tickets for event
- `PUT /api/tickets/:id` - Update ticket (authenticated, event owner only)
- `DELETE /api/tickets/:id` - Delete ticket (authenticated, event owner only)

### Purchases
- `POST /api/purchases` - Purchase ticket (authenticated)
- `GET /api/purchases/my-purchases` - Get user's purchases (authenticated)
- `GET /api/purchases/:id` - Get purchase by ID (authenticated)
- `GET /api/purchases/event/:eventId/sales` - Get event sales (authenticated, event owner only)
- `PUT /api/purchases/:id/cancel` - Cancel purchase (authenticated, buyer only)

## Setup Instructions

### 1. Database Migration
The migration has been applied. Your database now includes:
- Event table
- Ticket table
- Purchase table
- Updated EventOwner relations

### 2. Start Backend
```bash
cd backend
npm start
```

### 3. Start Frontend
```bash
cd frontend
npm run dev
```

## Usage Flow

### For Event Organizers:
1. Sign up/Sign in
2. Navigate to Events page
3. Click "Create Event" button
4. Fill in event details (title, description, category, location, dates)
5. After creation, click "Manage Event"
6. Create ticket types with different prices and quantities
7. Monitor sales in the "Sales" tab

### For Event Attendees:
1. Browse events on the Events page
2. Filter by category
3. Click on an event to view details
4. Select a ticket type and click "Buy Now"
5. Choose quantity and confirm purchase
6. View purchased tickets in "My Tickets" (from profile dropdown)
7. Cancel purchases if needed

## Key Features Explained

### Ticket Management
- Event owners can create multiple ticket types per event
- Each ticket has: name, type, price, quantity, and optional description
- Real-time tracking of sold vs available tickets
- Visual progress bars show sales status

### Purchase System
- Validates ticket availability before purchase
- Atomic transactions ensure data consistency
- Automatic inventory updates
- Purchase history with event details
- Cancellation feature that restores ticket inventory

### Sales Analytics
- Total revenue calculation
- Total tickets sold count
- Transaction history with buyer information
- Detailed sales table with filtering

### Profile Enhancements
- Tab-based interface for profile info and events
- Quick access to manage events
- Event creation shortcut
- Display of all user-created events with statistics

## Security Features
- JWT authentication for all protected routes
- Event ownership verification for management operations
- Purchase ownership verification for cancellations
- Input validation on all endpoints

## UI/UX Highlights
- Responsive design for all screen sizes
- Gradient backgrounds with glassmorphism
- Smooth transitions and hover effects
- Loading states and error handling
- Modal dialogs for purchase confirmation
- Empty states with call-to-action buttons

## Technologies Used

### Backend
- Node.js + Express
- Prisma ORM
- PostgreSQL
- JWT Authentication
- bcrypt for password hashing

### Frontend
- React 18
- React Router v6
- Tailwind CSS
- Context API for state management
- Modern ES6+ JavaScript

## Next Steps (Optional Enhancements)
1. Payment integration (Stripe, PayPal)
2. Email notifications for purchases
3. QR code ticket generation
4. Event search functionality
5. Reviews and ratings
6. Event recommendations
7. Social sharing features
8. Calendar integration
9. Refund system
10. Event analytics dashboard

## Troubleshooting

### Database Issues
If you encounter database errors:
```bash
cd backend
npx prisma migrate reset
npx prisma migrate dev
```

### Port Conflicts
- Backend runs on port 5000
- Frontend runs on port 5173 (Vite default)
- PostgreSQL runs on port 5432

### CORS Issues
The backend is configured to accept requests from all origins. For production, update the CORS configuration in `backend/src/app.js`.

## File Structure
```
backend/
├── src/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── eventController.js
│   │   ├── ticketController.js
│   │   └── purchaseController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── eventRoutes.js
│   │   ├── ticketRoutes.js
│   │   └── purchaseRoutes.js
│   └── app.js
└── prisma/
    └── schema.prisma

frontend/
├── src/
│   ├── pages/
│   │   ├── Events.jsx
│   │   ├── EventDetail.jsx
│   │   ├── CreateEvent.jsx
│   │   ├── ManageEvent.jsx
│   │   ├── MyTickets.jsx
│   │   └── Profile.jsx
│   └── App.jsx
```

## Support
For issues or questions, check the console logs in both frontend and backend for detailed error messages.
