# Email Configuration Guide

## Development Mode (Default)

By default, the app runs in **development mode** and will **print OTP codes to the console** instead of sending emails.

When you sign up, check your backend terminal and you'll see:

```
============================================================
📧 DEVELOPMENT MODE - OTP EMAIL
============================================================
To: user@example.com
Name: John Doe
OTP Code: 123456
============================================================
```

Just copy the OTP code from the console and paste it in the verification page!

## Production Mode (Real Emails)

To send real emails via Gmail, follow these steps:

### Step 1: Enable 2-Factor Authentication
1. Go to your Google Account: https://myaccount.google.com/
2. Click on "Security" in the left sidebar
3. Enable "2-Step Verification" if not already enabled

### Step 2: Generate App Password
1. Go to App Passwords: https://myaccount.google.com/apppasswords
2. Select "Mail" as the app
3. Select "Other" as the device and name it "EventHub"
4. Click "Generate"
5. Copy the 16-character password (it will look like: `abcd efgh ijkl mnop`)

### Step 3: Update .env File
```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=abcdefghijklmnop
```

**Important:** 
- Remove spaces from the app password
- Use the app password, NOT your regular Gmail password
- Keep this password secret and never commit it to Git

### Step 4: Restart Server
```bash
npm run dev
```

## Testing

### Development Mode Testing:
1. Sign up with any email address
2. Check the backend console for the OTP code
3. Enter the code in the verification page

### Production Mode Testing:
1. Sign up with a real email address
2. Check your email inbox for the OTP
3. Enter the code in the verification page

## Troubleshooting

### "BadCredentials" Error
- Make sure you're using an App Password, not your regular password
- Verify 2-Factor Authentication is enabled
- Check that there are no spaces in the password
- Make sure EMAIL_USER is your full Gmail address

### Email Not Received
- Check spam/junk folder
- Verify the email address is correct
- Check Gmail's "Less secure app access" settings
- Try generating a new App Password

### Still Having Issues?
Use development mode (default) which prints OTP to console - no email setup needed!
