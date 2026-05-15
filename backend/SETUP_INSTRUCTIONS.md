# Setup Instructions

## Fix Prisma Client Error

If you see the error: `Cannot read properties of undefined (reading 'findUnique')`

Follow these steps:

### Step 1: Stop the Backend Server
Press `Ctrl + C` in the terminal where the backend is running.

### Step 2: Generate Prisma Client
```bash
cd backend
npx prisma generate
```

### Step 3: Run Migration
```bash
npx prisma migrate dev --name add_otp_verification
```

### Step 4: Start the Server Again
```bash
npm run dev
```

## Email Configuration

Update the `.env` file with your Gmail credentials:

```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
```

### How to get Gmail App Password:
1. Go to your Google Account: https://myaccount.google.com/
2. Enable 2-Factor Authentication if not already enabled
3. Go to App Passwords: https://myaccount.google.com/apppasswords
4. Generate a new app password for "Mail"
5. Copy the 16-character password and use it in `EMAIL_PASSWORD`

## Testing

1. Go to http://localhost:5173/signup
2. Fill in the signup form
3. Check your email for the 6-digit OTP code
4. Enter the code on the verification page
5. You'll be redirected to your profile!
