import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Get the generative model (Gemini 2.0 Flash)
const model = genAI.getGenerativeModel({ 
    model: process.env.GEMINI_MODEL,
    generationConfig: {
        temperature: 0.7,
        topP: 0.8,
        topK: 40,
        maxOutputTokens: 1024, // Keep it reasonable for free tier
    }
});

// Get embedding model
const embeddingModel = genAI.getGenerativeModel({ 
    model: process.env.GEMINI_EMBEDDING_MODEL 
});

// Function to generate text response using Gemini 2.0 Flash
export const generateChatResponse = async (userMessage, conversationHistory = [], relevantMemories = [], relevantKnowledge = [], userName = '') => {
    try {
        // Build context from conversation history (limit for free tier)
        let context = '';
        if (conversationHistory.length > 0) {
            context = conversationHistory
                .slice(-3) // Last 3 messages to stay within token limits
                .map(msg => `${msg.role}: ${msg.content}`)
                .join('\n');
        }

        // Add relevant memories from past conversations
        let memoryContext = '';
        if (relevantMemories.length > 0) {
            memoryContext = '\nRelevant past conversations:\n' + 
                relevantMemories
                    .slice(0, 2) // Limit to 2 most relevant memories
                    .map(memory => `- ${memory.content}`)
                    .join('\n');
        }

        // Add relevant knowledge base information
        let knowledgeContext = '';
        if (relevantKnowledge.length > 0) {
            knowledgeContext = '\nRelevant information:\n' + 
                relevantKnowledge
                    .slice(0, 2) // Limit to 2 most relevant pieces
                    .map(knowledge => `- ${knowledge.content}`)
                    .join('\n');
        }

        // Create personalized prompt (optimized for token usage)
        const prompt = `You are a helpful AI chatbot with memory.${userName ? ` You are talking to ${userName}.` : ''}

${context ? `Current conversation:\n${context}\n` : ''}${memoryContext}${knowledgeContext}

User: ${userMessage}

Please provide a helpful response.`;

        // Generate response
        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text();

    } catch (error) {
        console.error('Error generating chat response:', error);
        throw new Error('Failed to generate response');
    }
};

// Function to generate embeddings using Gemini
export const generateEmbedding = async (text) => {
    try {
        // Use Gemini embedding model
        const result = await embeddingModel.embedContent(text);
        return result.embedding.values;
    } catch (error) {
        console.error('Error generating Gemini embedding, using fallback:', error);
        // Return simple hash-based embedding as fallback for free tier
        return createSimpleEmbedding(text);
    }
};

// Fallback simple embedding function (for free tier limits)
const createSimpleEmbedding = (text) => {
    const words = text.toLowerCase().split(/\s+/);
    const embedding = new Array(384).fill(0); // 384-dimensional embedding
    
    words.forEach((word, index) => {
        const hash = simpleHash(word);
        const position = Math.abs(hash) % 384;
        embedding[position] += 1 / (index + 1); // Weight by position
    });
    
    // Normalize the embedding
    const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
    return magnitude > 0 ? embedding.map(val => val / magnitude) : embedding;
};

// Simple hash function
const simpleHash = (str) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32-bit integer
    }
    return hash;
};

// Function to calculate cosine similarity between two embeddings
export const calculateSimilarity = (embedding1, embedding2) => {
    if (embedding1.length !== embedding2.length) {
        return 0;
    }
    
    let dotProduct = 0;
    let magnitude1 = 0;
    let magnitude2 = 0;
    
    for (let i = 0; i < embedding1.length; i++) {
        dotProduct += embedding1[i] * embedding2[i];
        magnitude1 += embedding1[i] * embedding1[i];
        magnitude2 += embedding2[i] * embedding2[i];
    }
    
    magnitude1 = Math.sqrt(magnitude1);
    magnitude2 = Math.sqrt(magnitude2);
    
    if (magnitude1 === 0 || magnitude2 === 0) {
        return 0;
    }
    
    return dotProduct / (magnitude1 * magnitude2);
};

// Function to find similar messages based on embeddings
export const findSimilarMessages = async (userId, queryEmbedding, currentSessionId, limit = 5) => {
    try {
        // Import here to avoid circular dependency
        const Conversation = (await import('../models/ConversationModel.js')).default;
        
        // Find conversations from other sessions
        const conversations = await Conversation.find({
            userId: userId,
            sessionId: { $ne: currentSessionId }, // Exclude current session
            isActive: true
        }).select('messages').limit(10);

        const similarMessages = [];

        // Check messages from other conversations
        for (const conversation of conversations) {
            for (const message of conversation.messages) {
                if (message.embedding && message.embedding.length > 0) {
                    const similarity = calculateSimilarity(queryEmbedding, message.embedding);
                    
                    if (similarity > 0.7) { // Similarity threshold
                        similarMessages.push({
                            content: message.content,
                            role: message.role,
                            similarity: similarity,
                            timestamp: message.timestamp
                        });
                    }
                }
            }
        }

        // Sort by similarity and return top results
        return similarMessages
            .sort((a, b) => b.similarity - a.similarity)
            .slice(0, limit);
    } catch (error) {
        console.error('Error finding similar messages:', error);
        return [];
    }
};

// Function to find relevant knowledge from knowledge base
export const findRelevantKnowledge = async (queryEmbedding, limit = 3) => {
    try {
        // Import here to avoid circular dependency
        const Knowledge = (await import('../models/KnowledgeModel.js')).default;
        
        const knowledgeItems = await Knowledge.find({}).select('content title embedding metadata');
        const relevantItems = [];

        for (const item of knowledgeItems) {
            if (item.embedding && item.embedding.length > 0) {
                const similarity = calculateSimilarity(queryEmbedding, item.embedding);
                
                if (similarity > 0.6) { // Knowledge similarity threshold
                    relevantItems.push({
                        content: item.content,
                        title: item.title,
                        similarity: similarity,
                        category: item.category,
                        source: item.metadata?.source || 'unknown'
                    });
                }
            }
        }

        // Sort by similarity and return top results
        return relevantItems
            .sort((a, b) => b.similarity - a.similarity)
            .slice(0, limit);
    } catch (error) {
        console.error('Error finding relevant knowledge:', error);
        return [];
    }
};

// Test function to verify Gemini connection
export const testGeminiConnection = async () => {
    try {
        const result = await model.generateContent("Say hello in one word!");
        const response = await result.response;
        console.log('Gemini connection successful:', response.text());
        return true;
    } catch (error) {
        console.error('Gemini connection failed:', error);
        return false;
    }
};

// Function to summarize conversation for memory management
export const summarizeConversation = async (messages) => {
    try {
        if (messages.length < 5) {
            return ''; // Don't summarize short conversations
        }

        const conversationText = messages
            .map(msg => `${msg.role}: ${msg.content}`)
            .join('\n');

        const prompt = `Summarize this conversation in 2-3 sentences, focusing on key topics and user preferences:

${conversationText}

Summary:`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error('Error summarizing conversation:', error);
        return '';
    }
};
