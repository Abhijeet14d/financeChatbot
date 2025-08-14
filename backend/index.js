import express from 'express';
import dotenv from 'dotenv';
dotenv.config();

import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import knowledgeRoutes from './routes/knowledgeRoutes.js';
import cors from 'cors';
import { initializeFinanceKnowledge } from './data/financeKnowledge.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
}));

app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/knowledge', knowledgeRoutes);

app.use('/', (req, res)=>{
    res.send('💰 Finance ChatBot API with RAG & Memory - Ready for Production! 🚀');
});

// Initialize database and services
const initializeServices = async () => {
    try {
        // Connect to MongoDB
        await connectDB();
        console.log('✅ MongoDB connected');
        
        // Initialize finance knowledge base directly in MongoDB
        try {
            const knowledgeInitialized = await initializeFinanceKnowledge();
            if (knowledgeInitialized) {
                console.log('✅ Finance knowledge base loaded to MongoDB');
            }
        } catch (knowledgeError) {
            console.warn('⚠️ Finance knowledge initialization failed:', knowledgeError);
        }
        
    } catch (error) {
        console.error('❌ Service initialization error:', error);
    }
};

initializeServices();

app.listen(PORT, ()=>{
    console.log(`🚀 Finance ChatBot Server running on port ${PORT}`);
    console.log('📊 Features: RAG, Memory, ChromaDB, Finance Domain');
});