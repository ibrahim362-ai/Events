# Event Owner Management Dashboard

## Overview
A comprehensive dashboard for event owners to create, manage, edit, and delete events with full CRUD operations, image upload functionality, and form validation using react-hook-form.

## Backend Implementation

### CRUD Routes (`backend/src/routes/eventRoutes.js`)

All routes are protected by `authenticateToken` middleware and include ownership verification:

**Endpoints:**
- `POST /api/events` - Create new event
- `GET /api/events` - Get all events (public)
- `GET /api/events/my-events` - Get user's events (protected)
- `GET /api/events/:id` - Get event by ID (public)
- `PUT /api/events/:id` - Update event (protected, owner only)
- `DELETE /api/events/:id` - Delete event (protected, owner only)
- `POST /api/events/upload-image` - Upload event banner image (protected)

### Authorization Middleware

**Ownership Verification:**
- Update and delete operations verify that `event.ownerId === req.user.id`
- Returns 403 Forbidden if user is not the event owner
- Prevents unauthorized modifications

### Image Upload (`backend/src/utils/imageUpload.js`)

**Features:**
- Multer for file handling with memory storage
- File type validation (images only)
- 5MB file size limit
- Cloudinary integration (optional)
- Base64 fallback if Cloudinary not configured

**Upload Process:**
1. File uploaded via multipart/form-data
2. Stored in memory buffer
3. Uploaded to Cloudinary (if configured)
4. Falls back to base64 data URL
5. Returns image URL for storage

**Cloudinary Configuration:**
Add to `.env` file:
```
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

**Image Transformations:**
- Max dimensions: 1200x630px
- Auto quality optimization
- Organized in 'events' folder

### Event Controller Updates

**uploadEventImage Function:**
- Accepts single image file
- Validates file presence
- Attempts Cloudinary upload
- Falls back to base64 if Cloudinary unavailable
- Returns image URL

**Update Event:**
- Partial updates supported
- Only provided fields are updated
- Ownership verification before update
- Returns updated event with relations

**Delete Event:**
- Ownership verification
- Cascade deletes tickets and purchases (Prisma)
- Returns success message

## Frontend Implementation

### EventForm Component (`frontend/src/components/EventForm.jsx`)

**Features:**
- Built with react-hook-form for validation
- Reusable for create and edit operations
- Real-time validation with error messages
- Image upload with preview
- Date/time pickers with validation

**Form Fields:**
- Title (required, 3-100 characters)
- Description (required, 10-2000 characters)
- Category (required, dropdown)
- Location (required, min 3 characters)
- Start Date & Time (required, must be future)
- End Date & Time (required, must be after start)
- Event Banner Image (optional, up to 5MB)

**Validation Rules:**
- Title: Min 3, max 100 characters
- Description: Min 10, max 2000 characters
- Start date must be in the future
- End date must be after start date
- Image must be under 5MB
- Image must be valid image format

**Image Upload:**
- Click to upload interface
- Drag-and-drop support
- Image preview before submission
- Remove image functionality
- Upload progress indicator
- Error handling

### Dashboard Page (`frontend/src/pages/Dashboard.jsx`)

**Overview Statistics:**
- Total Events count
- Active Events count
- Total Revenue from all events
- Total Tickets Sold across all events

**Event List Features:**
- Event cards with image, title, and details
- Status badges (Active, Completed, Cancelled)
- Quick stats per event (tickets sold, revenue, ticket types)
- Action buttons for each event

**Actions Available:**
- View - Navigate to public event page
- Manage - Access ticket and sales management
- Edit - Update event details
- Mark Complete - Change status to completed
- Delete - Remove event permanently

**Empty State:**
- Displayed when no events exist
- Call-to-action to create first event

### CreateEvent Page (`frontend/src/pages/CreateEvent.jsx`)

**Features:**
- Uses EventForm component
- Authentication check
- Error handling
- Success redirect to event detail page
- Cancel button to return to events list

**Flow:**
1. User navigates to /events/create
2. Authentication verified
3. Form displayed with empty fields
4. User fills in event details
5. Optional image upload
6. Form validation on submit
7. Event created via API
8. Redirect to new event page

### EditEvent Page (`frontend/src/pages/EditEvent.jsx`)

**Features:**
- Loads existing event data
- Pre-fills form with current values
- Ownership verification
- Date formatting for datetime-local inputs
- Update via PUT request
- Success redirect to event page

**Flow:**
1. User navigates to /events/:id/edit
2. Fetch event data
3. Verify ownership
4. Pre-fill form with existing data
5. User modifies fields
6. Form validation on submit
7. Event updated via API
8. Redirect to event page

### ManageEvent Page (Existing)

**Features:**
- Ticket management (create, delete)
- Sales analytics
- Revenue tracking
- Buyer information
- Ticket sales progress

### Navigation Updates

**Navbar Dropdown:**
- My Profile
- Dashboard (new)
- Create Event (new)
- My Tickets
- Sign Out

## Dependencies

### Backend
```bash
npm install multer cloudinary
```

### Frontend
```bash
npm install react-hook-form
```

## Usage Guide

### Creating an Event

1. Sign in to your account
2. Click "Create Event" in navbar dropdown or dashboard
3. Fill in event details:
   - Event title
   - Description
   - Category
   - Location
   - Start and end dates
4. Upload event banner image (optional)
5. Click "Create Event"
6. Redirected to event detail page

### Editing an Event

1. Navigate to Dashboard
2. Find your event
3. Click "Edit" button
4. Modify event details
5. Update image if needed
6. Click "Update Event"
7. Changes saved and redirected

### Managing Tickets

1. Navigate to Dashboard
2. Click "Manage" on event
3. Create ticket types with pricing
4. View sales analytics
5. Track revenue and sold tickets

### Deleting an Event

1. Navigate to Dashboard
2. Find event to delete
3. Click "Delete" button
4. Confirm deletion
5. Event and all related data removed

## Security Features

### Authorization
- All write operations require authentication
- Ownership verification on update/delete
- JWT token validation
- Protected routes

### Image Upload Security
- File type validation
- File size limits (5MB)
- Secure storage (Cloudinary or base64)
- Error handling for malicious files

### Form Validation
- Client-side validation with react-hook-form
- Server-side validation in controllers
- SQL injection prevention (Prisma)
- XSS protection

## API Examples

### Create Event
```javascript
POST /api/events
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Summer Music Festival",
  "description": "Annual outdoor music festival",
  "category": "Music",
  "location": "Central Park, NY",
  "startDate": "2024-07-15T14:00:00",
  "endDate": "2024-07-15T22:00:00",
  "image": "https://cloudinary.com/..."
}
```

### Update Event
```javascript
PUT /api/events/123
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Updated Title",
  "status": "completed"
}
```

### Upload Image
```javascript
POST /api/events/upload-image
Authorization: Bearer <token>
Content-Type: multipart/form-data

FormData: {
  image: <file>
}
```

### Delete Event
```javascript
DELETE /api/events/123
Authorization: Bearer <token>
```

## Routes

- `/dashboard` - Event owner dashboard
- `/events/create` - Create new event
- `/events/:id/edit` - Edit existing event
- `/events/:id/manage` - Manage tickets and sales
- `/events/:id` - View event details

## Key Features

- **Full CRUD Operations**: Create, read, update, delete events
- **Image Upload**: Cloudinary integration with base64 fallback
- **Form Validation**: Client and server-side validation
- **Ownership Protection**: Only owners can edit/delete
- **Dashboard Analytics**: Revenue, tickets, and performance metrics
- **Responsive Design**: Works on all device sizes
- **Error Handling**: Comprehensive error messages
- **Loading States**: User feedback during operations

## Future Enhancements

- Bulk event operations
- Event duplication
- Advanced analytics and charts
- Export sales data to CSV
- Event templates
- Scheduled event publishing
- Multi-image gallery
- Video upload support
- Event categories management
- Custom event URLs
- SEO optimization
- Social media sharing
