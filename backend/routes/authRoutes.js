import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/UserModel.js';
import { protect } from '../middlewares/auth.js';
import jwt from 'jsonwebtoken';
import { testGeminiConnection, generateChatResponse } from '../services/aiService.js';

const router = express.Router();

router.post('/register', async (req, res)=>{
    try {
        const { name, email, password } = req.body; 
        if(!name || !email || !password){
            return res.status(400).json({ message: "All fields are required" });
        }
        const existingUser = await User.findOne({ email });
        if(existingUser){
            return res.status(400).json({ message: "User already exists" });
        }
        if(password.length < 6){
            return res.status(400).json({ message: "Password must be at least 6 characters long" });
        }
        const hashedPass = await bcrypt.hash(password, 10);
        const newUser = new User({
            name,
            email,
            password: hashedPass
        });
        await newUser.save();
        const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        return res.status(201).json({ msg : "new User created", newUser, token });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Server error in registration" });
    }
});

router.post('/login', async (req, res)=>{
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        return res.status(200).json({ msg: "User logged in", user, token });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Server error in login" });
    }
});

router.get('/profile', protect, async (req, res)=>{
    try {
        const user = await User.findById(req.user.id).select('-password');
        return res.status(200).json({ user });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Server error in fetching profile" });
    }
});

router.get('/logout', protect, (req, res)=>{
    try {
        console.log('User logged out');
        return res.status(200).json({ message: "User logged out" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Server error in logging out" });
    }
});

// Test endpoint for Gemini API
router.get('/test-gemini', protect, async (req, res) => {
    try {
        const connectionTest = await testGeminiConnection();
        if (connectionTest) {
            const testResponse = await generateChatResponse(
                "Hello, this is a test message!", 
                [], 
                [], 
                [], 
                req.user.name
            );
            return res.status(200).json({ 
                message: "Gemini API working", 
                testResponse 
            });
        } else {
            return res.status(500).json({ message: "Gemini API connection failed" });
        }
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Error testing Gemini API" });
    }
});

export default router;