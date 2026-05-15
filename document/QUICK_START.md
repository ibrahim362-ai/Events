# Quick Start Guide - Event Management System

## 🚀 Start the Application

### Terminal 1 - Backend
```bash
cd backend
npm start
```
Server runs on: http://localhost:5000

### Terminal 2 - Frontend
```bash
cd frontend
npm run dev
```
App runs on: http://localhost:5173

## 📋 Quick Test Flow

### 1. Create an Account
- Go to http://localhost:5173/signup
- Fill in your details
- Verify OTP from console/email

### 2. Create Your First Event
- Click "Create Event" button on Events page
- Fill in:
  - Title: "Summer Music Festival"
  - Description: "Amazing outdoor concert"
  - Category: Music
  - Location: "Central Park"
  - Start Date: Pick a future date
  - End Date: Pick a date after start
- Click "Create Event"

### 3. Add Tickets
- After creation, click "Manage Event"
- Click "+ Create Ticket"
- Add multiple ticket types:
  
  **General Admission:**
  - Name: "General Admission"
  - Type: general
  - Price: 50
  - Quantity: 100
  
  **VIP:**
  - Name: "VIP Pass"
  - Type: vip
  - Price: 150
  - Quantity: 20

### 4. Test Purchase Flow
- Sign out and create another account (or use same)
- Browse to your event
- Click "Buy Now" on a ticket
- Select quantity
- Confirm purchase
- Check "My Tickets" from profile dropdown

### 5. View Sales Analytics
- Sign in as event owner
- Go to event → "Manage Event"
- Click "Sales" tab
- See revenue, tickets sold, and transactions

## 🎯 Key URLs

| Page | URL | Auth Required |
|------|-----|---------------|
| Home | / | No |
| Events | /events | No |
| Event Detail | /events/:id | No |
| Create Event | /events/create | Yes |
| Manage Event | /events/:id/manage | Yes (Owner) |
| My Tickets | /my-tickets | Yes |
| Profile | /profile/:username | Yes |

## 🔑 API Testing (Postman/Thunder Client)

### Create Event
```http
POST http://localhost:5000/api/events
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "title": "Tech Conference 2026",
  "description": "Latest in technology",
  "category": "Technology",
  "location": "Convention Center",
  "startDate": "2026-08-20T09:00:00Z",
  "endDate": "2026-08-20T18:00:00Z",
  "image": "https://example.com/image.jpg"
}
```

### Create Ticket
```http
POST http://localhost:5000/api/tickets
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "eventId": 1,
  "name": "General Admission",
  "description": "Standard entry ticket",
  "price": 50.00,
  "quantity": 100,
  "type": "general"
}
```

### Purchase Ticket
```http
POST http://localhost:5000/api/purchases
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "ticketId": 1,
  "quantity": 2
}
```

### Get My Purchases
```http
GET http://localhost:5000/api/purchases/my-purchases
Authorization: Bearer YOUR_JWT_TOKEN
```

### Get Event Sales (Owner Only)
```http
GET http://localhost:5000/api/purchases/event/1/sales
Authorization: Bearer YOUR_JWT_TOKEN
```

## 🎨 UI Features to Test

### Events Page
- ✅ Category filtering
- ✅ Create Event button (when logged in)
- ✅ Event cards with gradient effects
- ✅ Hover animations
- ✅ View Details button

### Event Detail Page
- ✅ Event information display
- ✅ Ticket cards with availability
- ✅ Purchase modal
- ✅ Quantity selector
- ✅ Total price calculation
- ✅ Manage button (for owners)

### Manage Event Page
- ✅ Tickets tab with creation form
- ✅ Sales tab with analytics
- ✅ Revenue summary cards
- ✅ Sales table with buyer info
- ✅ Ticket progress bars
- ✅ Delete ticket functionality

### My Tickets Page
- ✅ Purchase history
- ✅ Ticket details with event info
- ✅ Status badges (confirmed/cancelled)
- ✅ Cancel purchase button
- ✅ View Event button
- ✅ Empty state

### Profile Page
- ✅ Profile Info tab
- ✅ My Events tab (for own profile)
- ✅ Event list with manage buttons
- ✅ Create Event shortcut
- ✅ Event statistics

## 🐛 Common Issues

### "Event not found"
- Make sure the event ID exists
- Check if you're using the correct URL

### "Not authorized"
- Verify you're logged in
- Check if you're the event owner for management operations

### "Not enough tickets available"
- Check ticket availability before purchase
- Reduce quantity or choose different ticket type

### "Purchase already cancelled"
- You can only cancel a purchase once
- Check purchase status in My Tickets

## 💡 Pro Tips

1. **Multiple Ticket Types**: Create different ticket types for better revenue optimization
2. **Early Bird Pricing**: Use early-bird type for promotional pricing
3. **Inventory Management**: Monitor ticket sales in real-time from Manage Event
4. **Category Organization**: Use consistent categories for better event discovery
5. **Image URLs**: Use high-quality images for better visual appeal

## 📊 Sample Data

### Event Categories
- Music
- Technology
- Food
- Sports
- Art
- Business
- Education
- Other

### Ticket Types
- general
- vip
- early-bird
- student

### Event Status
- active (default)
- cancelled
- completed

### Purchase Status
- confirmed (default)
- cancelled
- refunded

## 🎉 Success Indicators

You'll know everything is working when:
- ✅ Events appear on the Events page
- ✅ Tickets show correct availability
- ✅ Purchases update ticket inventory
- ✅ Sales analytics show correct totals
- ✅ Cancellations restore ticket quantities
- ✅ Profile shows user's events
- ✅ My Tickets displays purchases

## 🔄 Reset Database (if needed)
```bash
cd backend
npx prisma migrate reset
npx prisma migrate dev
```

This will clear all data and reapply migrations.

---

**Ready to go!** Start both servers and begin creating events! 🎊
