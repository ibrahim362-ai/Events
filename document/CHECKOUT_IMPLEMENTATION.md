# Multi-Step Ticket Purchase Flow Implementation

## Overview
This implementation adds a complete multi-step ticket purchase flow with order management and QR code generation for purchased tickets. Users can select multiple ticket types, complete purchases, and receive unique QR codes for each ticket.

## Database Changes

### New Models Added

**Order Model**
- `id`: Primary key
- `userId`: Foreign key to EventOwner
- `totalAmount`: Total order amount
- `status`: Order status (PENDING, COMPLETED, FAILED, CANCELLED)
- `purchases`: Related purchases
- `createdAt`, `updatedAt`: Timestamps

**TicketRecord Model** (NEW)
- `id`: Primary key
- `purchaseId`: Foreign key to Purchase
- `ticketUuid`: Hashed UUID for security (unique)
- `qrCodeData`: QR code data URL
- `isUsed`: Boolean flag for ticket validation
- `usedAt`: Timestamp when ticket was used
- `createdAt`, `updatedAt`: Timestamps

**Updated Purchase Model**
- Added `orderId` field to link purchases to orders
- Added `ticketRecords` relation for individual ticket instances
- Purchases can now be grouped under a single order

### Migrations
Run the migrations with:
```bash
cd backend
npx prisma migrate dev
```

## Backend Implementation

### QR Code Service (`backend/src/utils/qrCodeService.js`)

**Security Features:**
- Generates unique UUID v4 for each ticket
- Hashes UUIDs using SHA-256 before storage
- Creates QR code data URLs with high error correction
- Provides verification function for ticket validation

**Functions:**
- `generateTicketUuid()` - Creates unique UUID
- `hashTicketUuid(uuid)` - Hashes UUID for secure storage
- `generateQRCode(uuid)` - Generates QR code data URL
- `verifyTicketUuid(uuid, hash)` - Verifies ticket authenticity

### Order Controller Updates

**POST /api/orders** - Create Order (Enhanced)
- Accepts array of items: `[{ ticketId, quantity }]`
- Validates all tickets exist and are available
- Checks event status is active
- Verifies sufficient ticket quantity
- Creates order with PENDING status
- Processes mock payment
- Creates individual purchases for each ticket type
- **Generates individual TicketRecord for each quantity purchased**
- **Creates unique QR code for each ticket**
- **Stores hashed UUID for security**
- Decrements ticket quantities
- Updates order status to COMPLETED
- Returns order, purchases, and ticket records with QR codes

**GET /api/orders/my-orders** - Get User Orders (Enhanced)
- Returns all orders for authenticated user
- Includes related purchases, event details, and ticket records with QR codes

**GET /api/orders/:id** - Get Order by ID (Enhanced)
- Returns specific order details with ticket records
- Validates user authorization

### Dependencies Added
```bash
npm install qrcode uuid
```

## Frontend Implementation

### OrderConfirmation Page (`frontend/src/pages/OrderConfirmation.jsx`)

**Features:**
- Success confirmation message
- Order summary with total amount
- Display all purchased tickets grouped by event
- Individual QR codes for each ticket
- Download QR code functionality
- Print-friendly layout
- Ticket status indicators (Valid/Used)
- Important information section

**User Actions:**
- Print all tickets
- Download individual QR codes
- Navigate to My Tickets page
- View event details

### MyTickets Page Updates (`frontend/src/pages/MyTickets.jsx`)

**Enhanced Features:**
- Displays orders instead of individual purchases
- Grouped by order with order summary
- Toggle to show/hide QR codes
- Download individual QR codes
- Ticket status display (Valid/Used)
- Responsive grid layout for QR codes

### Checkout Page Updates
- Redirects to OrderConfirmation page after successful purchase
- Passes order ID for confirmation display

### Routing (`frontend/src/App.jsx`)
- Added route: `/orders/:orderId/confirmation`

## Security Implementation

### UUID Hashing
- Original UUIDs are generated on the backend
- UUIDs are hashed using SHA-256 before database storage
- Only hashed versions are stored in the database
- Original UUIDs are included in QR codes for scanning
- Verification compares hash of scanned UUID with stored hash

### QR Code Security
- Each ticket has a unique UUID
- QR codes contain the original UUID
- Backend can verify authenticity by hashing and comparing
- Prevents ticket duplication and fraud

## Usage Flow

1. User browses event details
2. Clicks "Go to Checkout" button
3. Selects ticket types and quantities
4. Reviews order summary
5. Clicks "Complete Purchase"
6. Backend validates and processes order
7. **Generates unique UUID for each ticket**
8. **Creates QR code for each ticket**
9. **Stores hashed UUID in database**
10. Mock payment processing
11. Tickets decremented, order completed
12. User redirected to Order Confirmation page
13. **QR codes displayed for each ticket**
14. User can download or print tickets

## Key Features

- **Multi-ticket selection**: Purchase multiple ticket types in one order
- **Individual QR codes**: Each ticket gets a unique QR code
- **Secure storage**: UUIDs are hashed before database storage
- **Download functionality**: Users can download individual QR codes
- **Print support**: Print-friendly layout for all tickets
- **Ticket validation**: Track used/unused tickets
- **Inventory management**: Real-time availability checking
- **Transaction safety**: Database transactions ensure data consistency
- **Order tracking**: All purchases grouped under orders
- **Error handling**: Comprehensive validation and error messages
- **Responsive design**: Works on all device sizes

## QR Code Specifications

- Format: PNG Data URL
- Size: 300x300 pixels
- Error Correction: High (Level H)
- Margin: 2 modules
- Colors: Black on white background

## Testing the Flow

1. Start backend: `cd backend && npm start`
2. Start frontend: `cd frontend && npm run dev`
3. Sign in as a user
4. Navigate to an event with available tickets
5. Click "Go to Checkout"
6. Add tickets to cart
7. Complete purchase
8. View Order Confirmation page with QR codes
9. Download or print tickets
10. Check My Tickets page to view all orders and QR codes

## Future Enhancements

- Real payment gateway integration (Stripe, PayPal)
- QR code scanning functionality for event organizers
- Ticket validation API endpoint
- Order confirmation emails with QR codes attached
- PDF ticket generation with QR codes
- Refund processing with ticket invalidation
- Order history with filters
- Promo codes and discounts
- Ticket transfer functionality
- Mobile wallet integration (Apple Wallet, Google Pay)
