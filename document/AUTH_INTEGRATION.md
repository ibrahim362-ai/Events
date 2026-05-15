# Authentication Integration Guide

## Overview
The application now has a complete authentication system connecting all pages with user authentication, protected routes, and session management.

## Features Implemented

### 1. Authentication Context (`frontend/src/context/AuthContext.jsx`)
- Centralized authentication state management
- Persistent login using localStorage
- Login, logout, and authentication check functions
- Automatic token and user data management

### 2. Protected Routes (`frontend/src/components/ProtectedRoute.jsx`)
- Wrapper component for routes requiring authentication
- Redirects unauthenticated users to signin page
- Shows loading state during authentication check

### 3. Updated Navbar (`frontend/src/components/Navbar.jsx`)
- Shows user profile dropdown when authenticated
- Displays Sign In/Sign Up buttons for guests
- Quick access to profile and logout functionality
- User avatar with first letter of name

### 4. Authentication Middleware (`backend/src/middlewares/authMiddleware.js`)
- JWT token verification for protected routes
- Validates Bearer tokens from Authorization header
- Attaches user data to request object

### 5. API Utility (`frontend/src/utils/api.js`)
- Centralized API request handler
- Automatic token attachment to requests
- Consistent error handling
- Reusable auth API methods

## User Flow

### Registration Flow
1. User visits `/signup`
2. Fills registration form (name, email, phone, password)
3. Backend creates user and sends OTP email
4. User redirected to `/verify-otp`
5. User enters 6-digit OTP code
6. On verification, user is logged in and redirected to profile

### Login Flow
1. User visits `/signin`
2. Enters email and password
3. If unverified, resends OTP and redirects to verification
4. If verified, receives JWT token
5. Token stored in localStorage
6. User redirected to their profile page

### Protected Access
1. User tries to access protected route (e.g., profile)
2. ProtectedRoute checks authentication status
3. If authenticated, shows requested page
4. If not authenticated, redirects to signin

## API Endpoints

### Public Endpoints
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/signin` - Login user
- `POST /api/auth/verify-otp` - Verify email with OTP
- `POST /api/auth/resend-otp` - Resend OTP code

### Protected Endpoints
- `GET /api/auth/profile/:username` - Get user profile (requires Bearer token)

## Usage Examples

### Using Auth Context in Components
```jsx
import { useAuth } from '../context/AuthContext';

function MyComponent() {
  const { user, isAuthenticated, logout } = useAuth();

  if (isAuthenticated()) {
    return <div>Welcome, {user.fullName}!</div>;
  }

  return <div>Please sign in</div>;
}
```

### Making Authenticated API Calls
```jsx
import { apiRequest } from '../utils/api';

const fetchData = async () => {
  try {
    const data = await apiRequest('/some-endpoint');
    console.log(data);
  } catch (error) {
    console.error(error.message);
  }
};
```

### Creating Protected Routes
```jsx
<Route 
  path="/protected" 
  element={
    <ProtectedRoute>
      <ProtectedPage />
    </ProtectedRoute>
  } 
/>
```

## Security Features

1. **JWT Tokens**: Secure token-based authentication
2. **Password Hashing**: Bcrypt with salt rounds
3. **Email Verification**: OTP-based email verification
4. **Token Expiry**: 7-day token expiration
5. **Protected Routes**: Client-side route protection
6. **Middleware Protection**: Server-side endpoint protection

## Testing the Integration

1. Start the backend server:
   ```bash
   cd backend
   npm start
   ```

2. Start the frontend:
   ```bash
   cd frontend
   npm run dev
   ```

3. Test the flow:
   - Register a new account
   - Verify email with OTP
   - Check that you're redirected to profile
   - Verify navbar shows user info
   - Try accessing profile while logged out
   - Test logout functionality

## Next Steps

Consider adding:
- Password reset functionality
- Remember me option
- Token refresh mechanism
- Social authentication (Google, GitHub)
- Two-factor authentication
- Session timeout warnings
- Account settings page
