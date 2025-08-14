import express from 'express';
import { protect } from '../middlewares/auth.js';
import Conversation from '../models/ConversationModel.js';
import Knowledge from '../models/KnowledgeModel.js';
import { v4 as uuidv4 } from 'uuid';
import { 
    generateEmbedding, 
    generateChatResponse, 
    findSimilarMessages,
    findRelevantKnowledge,
    calculateSimilarity 
} from '../services/aiService.js';

const router = express.Router();

// Start new conversation
router.post('/start', protect, async (req, res) => {
    try {
        const sessionId = uuidv4();
        const conversation = new Conversation({
            userId: req.user.id,
            sessionId,
            messages: []
        });
        
        await conversation.save();
        res.status(201).json({ 
            message: "New conversation started", 
            sessionId,
            conversationId: conversation._id 
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error starting conversation" });
    }
});

// Send message
router.post('/message', protect, async (req, res) => {
    try {
        const { sessionId, message } = req.body;
        
        if (!sessionId || !message) {
            return res.status(400).json({ message: "Session ID and message are required" });
        }

        // Find or create conversation
        let conversation = await Conversation.findOne({ 
            userId: req.user.id, 
            sessionId 
        });

        if (!conversation) {
            conversation = new Conversation({
                userId: req.user.id,
                sessionId,
                messages: []
            });
        }

        // Generate embedding for user message
        const userEmbedding = await generateEmbedding(message);
        
        // Add user message
        const userMessage = {
            role: 'user',
            content: message,
            embedding: userEmbedding
        };
        
        conversation.messages.push(userMessage);

        // Find relevant past messages (RAG)
        const relevantMessages = await findSimilarMessages(
            req.user.id, 
            userEmbedding, 
            sessionId
        );

        // Find relevant knowledge
        const relevantKnowledge = await findRelevantKnowledge(userEmbedding);

        // Generate AI response
        const aiResponse = await generateChatResponse(
            message,
            conversation.messages.slice(-5), // Last 5 messages for context
            relevantMessages,
            relevantKnowledge,
            req.user.name
        );

        // Generate embedding for AI response
        const aiEmbedding = await generateEmbedding(aiResponse);

        // Add AI message
        const aiMessage = {
            role: 'assistant',
            content: aiResponse,
            embedding: aiEmbedding
        };
        
        conversation.messages.push(aiMessage);
        conversation.lastActive = new Date();
        
        // Update conversation title if it's the first exchange
        if (conversation.messages.length === 2) {
            conversation.title = message.substring(0, 50) + (message.length > 50 ? '...' : '');
        }
        
        await conversation.save();

        res.status(200).json({ 
            message: aiResponse,
            sessionId: conversation.sessionId,
            messageCount: conversation.messages.length
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error processing message" });
    }
});

// Get conversation history
router.get('/history/:sessionId', protect, async (req, res) => {
    try {
        const conversation = await Conversation.findOne({
            userId: req.user.id,
            sessionId: req.params.sessionId
        }).select('messages title lastActive sessionId');

        if (!conversation) {
            return res.status(404).json({ message: "Conversation not found" });
        }

        // Return messages without embeddings to save bandwidth
        const messagesWithoutEmbeddings = conversation.messages.map(msg => ({
            role: msg.role,
            content: msg.content,
            timestamp: msg.timestamp
        }));

        res.status(200).json({ 
            sessionId: conversation.sessionId,
            title: conversation.title,
            lastActive: conversation.lastActive,
            messages: messagesWithoutEmbeddings 
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error fetching conversation" });
    }
});

// Get all user conversations
router.get('/conversations', protect, async (req, res) => {
    try {
        const conversations = await Conversation.find({
            userId: req.user.id,
            isActive: true
        }).select('sessionId title lastActive messages')
          .sort({ lastActive: -1 })
          .limit(20);

        const conversationList = conversations.map(conv => ({
            sessionId: conv.sessionId,
            title: conv.title,
            lastActive: conv.lastActive,
            messageCount: conv.messages.length,
            lastMessage: conv.messages.length > 0 ? 
                conv.messages[conv.messages.length - 1].content.substring(0, 100) : ''
        }));

        res.status(200).json({ conversations: conversationList });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error fetching conversations" });
    }
});

// Delete conversation
router.delete('/conversation/:sessionId', protect, async (req, res) => {
    try {
        const conversation = await Conversation.findOne({
            userId: req.user.id,
            sessionId: req.params.sessionId
        });

        if (!conversation) {
            return res.status(404).json({ message: "Conversation not found" });
        }

        conversation.isActive = false;
        await conversation.save();

        res.status(200).json({ message: "Conversation deleted successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error deleting conversation" });
    }
});

// Get system statistics
router.get('/stats', protect, async (req, res) => {
    try {
        const conversationCount = await Conversation.countDocuments({ userId: req.user.id });
        const knowledgeCount = await Knowledge.countDocuments();
        const totalMessages = await Conversation.aggregate([
            { $match: { userId: req.user.id } },
            { $project: { messageCount: { $size: "$messages" } } },
            { $group: { _id: null, total: { $sum: "$messageCount" } } }
        ]);

        const stats = {
            userConversations: conversationCount,
            totalKnowledge: knowledgeCount,
            totalMessages: totalMessages[0]?.total || 0,
            status: 'active',
            database: 'MongoDB',
            aiModel: 'Gemini 2.0 Flash'
        };

        res.status(200).json({ stats });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error fetching system stats" });
    }
});

export default router;
