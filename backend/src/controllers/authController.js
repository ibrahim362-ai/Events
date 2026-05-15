import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { generateOTP, sendOTPEmail } from '../utils/emailService.js';
import prisma from '../utils/prisma.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Generate unique username from full name
const generateUsername = async (fullName) => {
  const baseUsername = fullName
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[^a-z0-9]/g, '');
  
  let username = baseUsername;
  let counter = 1;
  
  while (await prisma.eventOwner.findUnique({ where: { username } })) {
    username = `${baseUsername}${counter}`;
    counter++;
  }
  
  return username;
};

export const signup = async (req, res, next) => {
  try {
    const { fullName, email, phone, password } = req.body;

    // Validation
    if (!fullName || !email || !phone || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check if email already exists
    const existingUser = await prisma.eventOwner.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate unique username
    const username = await generateUsername(fullName);

    // Generate OTP
    const otp = generateOTP();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Create event owner (unverified)
    const eventOwner = await prisma.eventOwner.create({
      data: {
        fullName,
        email,
        phone,
        password: hashedPassword,
        username,
        otp,
        otpExpiry,
        isVerified: false
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        username: true,
        isVerified: true,
        createdAt: true
      }
    });

    // Send OTP email
    try {
      await sendOTPEmail(email, otp, fullName);
    } catch (emailError) {
      // Delete the user if email fails
      await prisma.eventOwner.delete({ where: { id: eventOwner.id } });
      return res.status(500).json({ error: 'Failed to send verification email. Please try again.' });
    }

    res.status(201).json({
      message: 'Signup successful. Please check your email for verification code.',
      eventOwner
    });
  } catch (error) {
    next(error);
  }
};

export const signin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user by email
    const eventOwner = await prisma.eventOwner.findUnique({
      where: { email }
    });

    if (!eventOwner) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, eventOwner.password);

    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Check if email is verified
    if (!eventOwner.isVerified) {
      return res.status(403).json({ 
        error: 'Email not verified. Please verify your email first.',
        needsVerification: true,
        email: eventOwner.email
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: eventOwner.id, username: eventOwner.username },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Signin successful',
      eventOwner: {
        id: eventOwner.id,
        fullName: eventOwner.fullName,
        email: eventOwner.email,
        phone: eventOwner.phone,
        username: eventOwner.username,
        createdAt: eventOwner.createdAt
      },
      token
    });
  } catch (error) {
    next(error);
  }
};

export const getProfile = async (req, res, next) => {
  try {
    const { username } = req.params;

    const eventOwner = await prisma.eventOwner.findUnique({
      where: { username },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        username: true,
        createdAt: true
      }
    });

    if (!eventOwner) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    res.json({ eventOwner });
  } catch (error) {
    next(error);
  }
};

export const verifyOTP = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    // Validation
    if (!email || !otp) {
      return res.status(400).json({ error: 'Email and OTP are required' });
    }

    // Find user
    const eventOwner = await prisma.eventOwner.findUnique({
      where: { email }
    });

    if (!eventOwner) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if already verified
    if (eventOwner.isVerified) {
      return res.status(400).json({ error: 'Email already verified' });
    }

    // Check OTP
    if (eventOwner.otp !== otp) {
      return res.status(400).json({ error: 'Invalid OTP code' });
    }

    // Check OTP expiry
    if (new Date() > eventOwner.otpExpiry) {
      return res.status(400).json({ error: 'OTP has expired. Please request a new one.' });
    }

    // Update user as verified
    const updatedOwner = await prisma.eventOwner.update({
      where: { email },
      data: {
        isVerified: true,
        otp: null,
        otpExpiry: null
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        username: true,
        isVerified: true,
        createdAt: true
      }
    });

    // Generate JWT token
    const token = jwt.sign(
      { id: updatedOwner.id, username: updatedOwner.username },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Email verified successfully',
      eventOwner: updatedOwner,
      token
    });
  } catch (error) {
    next(error);
  }
};

export const resendOTP = async (req, res, next) => {
  try {
    const { email } = req.body;

    // Validation
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    // Find user
    const eventOwner = await prisma.eventOwner.findUnique({
      where: { email }
    });

    if (!eventOwner) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if already verified
    if (eventOwner.isVerified) {
      return res.status(400).json({ error: 'Email already verified' });
    }

    // Generate new OTP
    const otp = generateOTP();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Update OTP
    await prisma.eventOwner.update({
      where: { email },
      data: { otp, otpExpiry }
    });

    // Send OTP email
    await sendOTPEmail(email, otp, eventOwner.fullName);

    res.json({
      message: 'New OTP sent to your email'
    });
  } catch (error) {
    next(error);
  }
};
