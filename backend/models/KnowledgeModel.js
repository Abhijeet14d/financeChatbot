import mongoose from 'mongoose';

const knowledgeSchema = new mongoose.Schema({
    content: {
        type: String,
        required: true
    },
    title: {
        type: String,
        required: true
    },
    category: {
        type: String,
        default: 'general'
    },
    embedding: [{
        type: Number
    }],
    metadata: {
        source: {
            type: String,
            default: 'manual'
        },
        tags: [String],
        relevanceScore: {
            type: Number,
            default: 1.0
        },
        author: {
            type: String,
            default: 'system'
        }
    }
}, {
    timestamps: true
});

// Indexes for efficient vector similarity search
knowledgeSchema.index({ category: 1 });
knowledgeSchema.index({ 'metadata.tags': 1 });
knowledgeSchema.index({ 'metadata.relevanceScore': -1 });

export default mongoose.model('Knowledge', knowledgeSchema);
