# Event Management Platform

A comprehensive full-stack event management platform with secure authentication, ticket purchasing with QR codes, event analytics, and complete CRUD operations for event owners.

## 🚀 Features

### Authentication & Security
- **Email-based Registration** with OTP verification
- **Secure Login** with JWT token authentication
- **Password Hashing** using bcrypt
- **Protected Routes** for authenticated users only
- **Session Persistence** across page refreshes
- **7-day Token Expiration** for security

### Event Management
- **Create Events** with dynamic ticket types
- **Edit Events** with image upload support
- **Delete Events** with cascade deletion
- **Event Dashboard** with analytics and statistics
- **Ticket Management** (create, update, delete)
- **Event Categories** and filtering
- **Image Upload** (Cloudinary or base64 fallback)
- **Sale Deadlines** for ticket types

### Ticket System
- **Multi-Ticket Types** (General, VIP, Early Bird, Student, etc.)
- **Dynamic Pricing** per ticket type
- **Quantity Management** with real-time availability
- **QR Code Generation** for each purchased ticket
- **Secure UUID** with SHA-256 hashing
- **Ticket Records** with validation status
- **Sale Deadline** enforcement

### Order & Purchase Flow
- **Multi-Step Checkout** with cart functionality
- **Order Management** with status tracking
- **Payment Processing** (mock implementation)
- **Order Confirmation** page with QR codes
- **Purchase History** with detailed records
- **Ticket Cancellation** with refund tracking

### Analytics & Reporting
- **Event Statistics** (tickets sold, revenue, sales rate)
- **Sales Over Time** (7-day line chart)
- **Ticket Performance** (bar chart by type)
- **Revenue Distribution** (pie chart)
- **Recent Purchases** tracking
- **Ticket Breakdown** by type
- **Average Ticket Price** calculation

### User Management
- User registration with full name, email, phone, and username
- Email verification via 6-digit OTP
- User profile pages with clean URL routing
- Personal ticket management with QR codes
- Order history and tracking
- Logout functionality with session cleanup

### UI/UX
- **Responsive Design** with Tailwind CSS
- **Interactive Charts** using Recharts
- **Dynamic Forms** with react-hook-form
- **Image Upload** with preview
- **Loading States** for better UX
- **Error Handling** with user-friendly messages
- **Print-Friendly** ticket pages

## 🏗️ Architecture

### Tech Stack

#### Frontend
- **React 19** - UI library
- **React Router DOM 7** - Client-side routing
- **Tailwind CSS 4** - Utility-first styling
- **Vite 8** - Build tool and dev server
- **React Hook Form** - Form validation
- **Recharts** - Data visualization

#### Backend
- **Node.js** with Express.js - REST API server
- **Prisma ORM** - Database management
- **PostgreSQL** - Relational database
- **JWT** - Token-based authentication
- **Nodemailer** - Email service for OTP delivery
- **bcryptjs** - Password hashing
- **Multer** - File upload handling
- **Cloudinary** - Image hosting (optional)
- **QRCode** - QR code generation
- **UUID** - Unique ticket identifiers

## 📁 Project Structure

```
.
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx              # Navigation with auth UI
│   │   │   ├── Footer.jsx              # Footer component
│   │   │   ├── ProtectedRoute.jsx      # Route protection wrapper
│   │   │   └── EventForm.jsx           # Reusable event form with tickets
│   │   ├── context/
│   │   │   └── AuthContext.jsx         # Global auth state
│   │   ├── pages/
│   │   │   ├── Home.jsx                # Landing page
│   │   │   ├── Events.jsx              # Events listing
│   │   │   ├── EventDetail.jsx         # Event details with tickets
│   │   │   ├── CreateEvent.jsx         # Create event with tickets
│   │   │   ├── EditEvent.jsx           # Edit event
│   │   │   ├── ManageEvent.jsx         # Event dashboard with analytics
│   │   │   ├── Dashboard.jsx           # Owner dashboard
│   │   │   ├── Checkout.jsx            # Multi-step checkout
│   │   │   ├── OrderConfirmation.jsx   # Order success with QR codes
│   │   │   ├── MyTickets.jsx           # User tickets with QR codes
│   │   │   ├── Signup.jsx              # Registration page
│   │   │   ├── Signin.jsx              # Login page
│   │   │   ├── VerifyOTP.jsx           # Email verification
│   │   │   └── Profile.jsx             # User profile
│   │   ├── utils/
│   │   │   └── api.js                  # API utility with auth
│   │   ├── App.jsx                     # Main app component
│   │   ├── main.jsx                    # Entry point
│   │   └── index.css                   # Global styles
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── authController.js       # Auth business logic
│   │   │   ├── eventController.js      # Event CRUD + stats
│   │   │   ├── ticketController.js     # Ticket management
│   │   │   ├── purchaseController.js   # Purchase operations
│   │   │   └── orderController.js      # Order processing
│   │   ├── middlewares/
│   │   │   ├── authMiddleware.js       # JWT verification
│   │   │   └── errorHandler.js         # Global error handler
│   │   ├── routes/
│   │   │   ├── authRoutes.js           # Auth API routes
│   │   │   ├── eventRoutes.js          # Event API routes
│   │   │   ├── ticketRoutes.js         # Ticket API routes
│   │   │   ├── purchaseRoutes.js       # Purchase API routes
│   │   │   └── orderRoutes.js          # Order API routes
│   │   ├── utils/
│   │   │   ├── emailService.js         # Email/OTP service
│   │   │   ├── prisma.js               # Prisma client
│   │   │   ├── imageUpload.js          # Image upload utility
│   │   │   └── qrCodeService.js        # QR code generation
│   │   └── app.js                      # Express app setup
│   ├── prisma/
│   │   ├── schema.prisma               # Database schema
│   │   └── migrations/                 # Database migrations
│   ├── server.js                       # Server entry point
│   ├── .env                            # Environment variables
│   └── package.json
│
├── AUTHENTICATION_SUMMARY.md           # Auth system overview
├── AUTH_INTEGRATION.md                 # Integration guide
├── EVENT_SYSTEM_GUIDE.md               # Event system documentation
├── CHECKOUT_IMPLEMENTATION.md          # Checkout flow guide
├── EVENT_OWNER_DASHBOARD.md            # Dashboard documentation
├── TICKET_TYPES_INTEGRATION.md         # Ticket types guide
├── MANAGE_EVENT_DASHBOARD.md           # Analytics documentation
└── README.md                           # This file
```

## 🗄️ Database Schema

### EventOwner Model
```prisma
model EventOwner {
  id          Int       @id @default(autoincrement())
  fullName    String
  email       String    @unique
  phone       String
  password    String    # Hashed with bcrypt
  username    String    @unique
  isVerified  Boolean   @default(false)
  otp         String?
  otpExpiry   DateTime?
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  events      Event[]
  purchases   Purchase[]
  orders      Order[]
}
```

### Event Model
```prisma
model Event {
  id          Int       @id @default(autoincrement())
  title       String
  description String
  category    String
  location    String
  startDate   DateTime
  endDate     DateTime
  image       String?
  status      String    @default("active")
  ownerId     Int
  owner       EventOwner @relation(fields: [ownerId], references: [id])
  tickets     Ticket[]
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
}
```

### Ticket Model
```prisma
model Ticket {
  id          Int       @id @default(autoincrement())
  eventId     Int
  event       Event     @relation(fields: [eventId], references: [id])
  name        String
  description String?
  price       Float
  quantity    Int
  sold        Int       @default(0)
  type        String
  saleDeadline DateTime?
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  purchases   Purchase[]
}
```

### Order Model
```prisma
model Order {
  id          Int       @id @default(autoincrement())
  userId      Int
  user        EventOwner @relation(fields: [userId], references: [id])
  totalAmount Float
  status      String    @default("PENDING")
  purchases   Purchase[]
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
}
```

### Purchase Model
```prisma
model Purchase {
  id          Int       @id @default(autoincrement())
  ticketId    Int
  ticket      Ticket    @relation(fields: [ticketId], references: [id])
  buyerId     Int
  buyer       EventOwner @relation(fields: [buyerId], references: [id])
  quantity    Int
  totalPrice  Float
  status      String    @default("confirmed")
  purchaseDate DateTime @default(now())
  orderId     Int?
  order       Order?    @relation(fields: [orderId], references: [id])
  ticketRecords TicketRecord[]
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
}
```

### TicketRecord Model
```prisma
model TicketRecord {
  id          Int       @id @default(autoincrement())
  purchaseId  Int
  purchase    Purchase  @relation(fields: [purchaseId], references: [id])
  ticketUuid  String    @unique  # Hashed UUID
  qrCodeData  String    # QR code data URL
  isUsed      Boolean   @default(false)
  usedAt      DateTime?
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
}
```

## 🔌 API Endpoints

### Authentication Endpoints

#### POST `/api/auth/signup`
Register a new user account
```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "password": "securePassword123",
  "username": "johndoe"
}
```

#### POST `/api/auth/signin`
Login with email and password
```json
{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

#### POST `/api/auth/verify-otp`
Verify email with OTP code
```json
{
  "email": "john@example.com",
  "otp": "123456"
}
```

#### POST `/api/auth/resend-otp`
Resend OTP to email
```json
{
  "email": "john@example.com"
}
```

#### GET `/api/auth/profile/:username`
Get user profile (requires Bearer token)

### Event Endpoints

#### POST `/api/events`
Create new event with tickets (protected)
```json
{
  "title": "Summer Music Festival",
  "description": "Annual outdoor music festival",
  "category": "Music",
  "location": "Central Park, NY",
  "startDate": "2024-07-15T14:00:00",
  "endDate": "2024-07-15T22:00:00",
  "image": "https://...",
  "tickets": [
    {
      "name": "General Admission",
      "price": 50.00,
      "quantity": 200,
      "type": "general",
      "saleDeadline": "2024-07-14T23:59:00"
    }
  ]
}
```

#### GET `/api/events`
Get all events (public)

#### GET `/api/events/my-events`
Get user's events (protected)

#### GET `/api/events/:id`
Get event by ID (public)

#### GET `/api/events/:id/stats`
Get event statistics (protected, owner only)

#### PUT `/api/events/:id`
Update event (protected, owner only)

#### DELETE `/api/events/:id`
Delete event (protected, owner only)

#### POST `/api/events/upload-image`
Upload event image (protected)

### Ticket Endpoints

#### POST `/api/tickets`
Create ticket type (protected, owner only)

#### GET `/api/tickets/event/:eventId`
Get tickets for event (public)

#### PUT `/api/tickets/:id`
Update ticket (protected, owner only)

#### DELETE `/api/tickets/:id`
Delete ticket (protected, owner only)

### Order Endpoints

#### POST `/api/orders`
Create order with multiple tickets (protected)
```json
{
  "items": [
    { "ticketId": 1, "quantity": 2 },
    { "ticketId": 2, "quantity": 1 }
  ]
}
```

#### GET `/api/orders/my-orders`
Get user's orders (protected)

#### GET `/api/orders/:id`
Get order by ID (protected)

### Purchase Endpoints

#### POST `/api/purchases`
Purchase single ticket (protected)

#### GET `/api/purchases/my-purchases`
Get user's purchases (protected)

#### GET `/api/purchases/:id`
Get purchase by ID (protected)

#### GET `/api/purchases/event/:eventId/sales`
Get event sales (protected, owner only)

#### PUT `/api/purchases/:id/cancel`
Cancel purchase (protected)

## 🌐 Frontend Routes

### Public Routes
- `/` - Home page
- `/events` - Browse events
- `/events/:id` - Event details
- `/signup` - User registration
- `/signin` - User login
- `/verify-otp` - Email verification

### Protected Routes
- `/dashboard` - Event owner dashboard
- `/events/create` - Create new event
- `/events/:id/edit` - Edit event
- `/events/:id/manage` - Manage event (analytics)
- `/events/:id/checkout` - Checkout page
- `/orders/:orderId/confirmation` - Order confirmation
- `/my-tickets` - User's tickets with QR codes
- `/:username` - User profile page

## 🚦 User Flows

### Event Creation Flow
1. Navigate to `/events/create`
2. Fill event details (title, description, category, location, dates)
3. Upload event banner image (optional)
4. Add ticket types dynamically
5. Configure each ticket (name, price, quantity, deadline)
6. Submit form
7. Event and tickets created atomically

### Ticket Purchase Flow
1. Browse events at `/events`
2. Click on event to view details
3. Click "Go to Checkout"
4. Select ticket types and quantities
5. Review order summary
6. Click "Complete Purchase"
7. Payment processed (mock)
8. Redirect to order confirmation
9. View and download QR codes

### Event Management Flow
1. Navigate to `/dashboard`
2. View all owned events with statistics
3. Click "Manage" on an event
4. View analytics dashboard with charts
5. Monitor sales, revenue, and ticket performance
6. Create additional ticket types
7. Track recent purchases

## 🛠️ Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL database
- Email service credentials (Gmail, SendGrid, etc.)
- Cloudinary account (optional, for image hosting)

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/eventdb"
JWT_SECRET="your-super-secret-jwt-key"
PORT=5000

# Email Configuration
EMAIL_USER="your-email@gmail.com"
EMAIL_PASS="your-app-password"

# Cloudinary (Optional)
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
```

4. Setup Prisma and database:
```bash
npm run setup
```

5. Start the server:
```bash
npm run dev
```

Backend runs on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start development server:
```bash
npm run dev
```

Frontend runs on `http://localhost:5173`

## 🧪 Testing the Platform

### Authentication
1. **Health Check**: Visit `http://localhost:5000/health`
2. **Register**: Go to `http://localhost:5173/signup`
3. **Verify Email**: Check email for OTP
4. **Login**: Use credentials to sign in

### Event Management
1. **Create Event**: Navigate to `/events/create`
2. **Add Tickets**: Use dynamic form to add ticket types
3. **Upload Image**: Upload event banner
4. **View Dashboard**: Check `/dashboard` for analytics

### Ticket Purchase
1. **Browse Events**: Visit `/events`
2. **View Details**: Click on an event
3. **Checkout**: Add tickets to cart
4. **Complete Order**: Process payment
5. **View QR Codes**: See tickets on confirmation page

### Analytics
1. **Manage Event**: Click "Manage" on your event
2. **View Stats**: See tickets sold, revenue, sales rate
3. **Check Charts**: View sales over time, performance
4. **Track Sales**: Monitor recent purchases

## 🔐 Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Tokens**: Secure token-based authentication
- **Email Verification**: OTP-based verification required
- **Token Expiry**: 7-day automatic expiration
- **Protected Routes**: Client and server-side protection
- **Ownership Verification**: Only owners can edit/delete
- **UUID Hashing**: SHA-256 for ticket security
- **Sale Deadline**: Automatic enforcement
- **CORS**: Configured for secure cross-origin requests
- **Environment Variables**: Sensitive data in .env files
- **Input Validation**: Client and server-side validation

## 📦 Available Scripts

### Backend
```bash
npm run dev          # Start with hot reload
npm start            # Start production server
npm run setup        # Generate Prisma client and run migrations
npm run prisma:generate  # Generate Prisma client
npm run prisma:migrate   # Run database migrations
```

### Frontend
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

## 🎨 Key Components

### AuthContext
Global authentication state management

### EventForm
Reusable form with dynamic ticket management using react-hook-form

### ManageEvent
Event dashboard with Recharts visualizations

### OrderConfirmation
QR code display and download functionality

### ProtectedRoute
Route protection wrapper with automatic redirects

## 📊 Analytics Features

### Event Statistics
- Total tickets sold vs. capacity
- Total revenue from completed orders
- Sales percentage and conversion rate
- Average ticket price

### Visualizations
- **Line Chart**: Sales over time (7 days)
- **Bar Chart**: Ticket type performance
- **Pie Chart**: Revenue distribution
- **Progress Bars**: Ticket sales progress

### Reports
- Recent purchases table
- Ticket breakdown by type
- Revenue per ticket type
- Sales trends and patterns

## 🚀 Future Enhancements

- [ ] Real payment gateway integration (Stripe, PayPal)
- [ ] Email notifications for purchases
- [ ] PDF ticket generation
- [ ] QR code scanning for validation
- [ ] Refund processing
- [ ] Event templates
- [ ] Discount codes and promotions
- [ ] Social media sharing
- [ ] Event reviews and ratings
- [ ] Waitlist functionality
- [ ] Recurring events
- [ ] Multi-language support
- [ ] Mobile app
- [ ] Advanced analytics
- [ ] Export reports to CSV/PDF

## 📝 Environment Variables

### Backend (.env)
```env
DATABASE_URL=          # PostgreSQL connection string
JWT_SECRET=            # Secret key for JWT signing
PORT=                  # Server port (default: 5000)
EMAIL_USER=            # Email service username
EMAIL_PASS=            # Email service password
CLOUDINARY_CLOUD_NAME= # Cloudinary cloud name (optional)
CLOUDINARY_API_KEY=    # Cloudinary API key (optional)
CLOUDINARY_API_SECRET= # Cloudinary API secret (optional)
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## 📄 License

This project is licensed under the MIT License.

## 👥 Support

For issues and questions:
- Check documentation files in the root directory
- Review API endpoint documentation
- Open an issue on the repository

---

Built with ❤️ using React, Node.js, PostgreSQL, Prisma, and Recharts
