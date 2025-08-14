import express from 'express';
import { protect } from '../middlewares/auth.js';
import Knowledge from '../models/KnowledgeModel.js';
import { generateEmbedding } from '../services/aiService.js';

const router = express.Router();

// Add knowledge to the knowledge base
router.post('/add', protect, async (req, res) => {
    try {
        const { title, content, category = 'general', tags = [] } = req.body;
        
        if (!title || !content) {
            return res.status(400).json({ message: "Title and content are required" });
        }

        // Generate embedding for the knowledge content
        const embedding = await generateEmbedding(content);

        const knowledge = new Knowledge({
            title,
            content,
            category,
            embedding,
            metadata: {
                source: 'user',
                tags,
                author: req.user.name
            }
        });

        await knowledge.save();

        res.status(201).json({ 
            message: "Knowledge added successfully",
            knowledgeId: knowledge._id
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error adding knowledge" });
    }
});

// Get all knowledge items
router.get('/all', protect, async (req, res) => {
    try {
        const knowledge = await Knowledge.find({})
            .select('title content category metadata createdAt')
            .sort({ createdAt: -1 })
            .limit(50);

        res.status(200).json({ knowledge });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error fetching knowledge" });
    }
});

// Delete knowledge item
router.delete('/:id', protect, async (req, res) => {
    try {
        const knowledge = await Knowledge.findByIdAndDelete(req.params.id);
        
        if (!knowledge) {
            return res.status(404).json({ message: "Knowledge not found" });
        }

        res.status(200).json({ message: "Knowledge deleted successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error deleting knowledge" });
    }
});

export default router;
