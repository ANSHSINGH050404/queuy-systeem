import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { addWelcomeEmailJob } from '../queue.js';

const router = express.Router();

router.post('/signup', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Generate a 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Save user with OTP and unverified status
    const user = new User({ 
      email, 
      password, 
      otp, 
      isVerified: false 
    });
    await user.save();
    
    // Queue the welcome email with OTP
    await addWelcomeEmailJob(email, otp);
    
    res.status(201).send({ message: 'User created. Verification OTP sent to email.' });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(400).send({ error: 'Signup failed' });
  }
});

router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ email });

    if (!user || user.otp !== otp) {
      return res.status(400).send({ error: 'Invalid OTP' });
    }

    user.isVerified = true;
    user.otp = undefined; // Clear OTP after success
    await user.save();

    res.send({ message: 'Email verified successfully' });
  } catch (error) {
    res.status(400).send({ error: 'Verification failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).send({ error: 'Invalid login' });
    }

    if (!user.isVerified) {
      return res.status(403).send({ error: 'Please verify your email first' });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.send({ token });
  } catch (error) {
    console.error('Login error:', error);
    res.status(400).send({ error: 'Login failed' });
  }
});

export default router;
