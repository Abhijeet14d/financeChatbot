import { ChromaClient } from 'chromadb';
import { generateEmbedding } from './aiService.js';
import dotenv from 'dotenv';

dotenv.config();

// Initialize ChromaDB client in embedded mode (no server required)
const client = new ChromaClient(); // Uses default embedded mode

// Collection names
const CONVERSATIONS_COLLECTION = 'conversation_memories';
const KNOWLEDGE_COLLECTION = 'finance_knowledge';

// Initialize collections
let conversationCollection = null;
let knowledgeCollection = null;

export const initializeChroma = async () => {
    try {
        // Create or get conversation collection
        try {
            conversationCollection = await client.getCollection({
                name: CONVERSATIONS_COLLECTION
            });
        } catch (error) {
            conversationCollection = await client.createCollection({
                name: CONVERSATIONS_COLLECTION,
                metadata: { "hnsw:space": "cosine" }
            });
        }

        // Create or get knowledge collection
        try {
            knowledgeCollection = await client.getCollection({
                name: KNOWLEDGE_COLLECTION
            });
        } catch (error) {
            knowledgeCollection = await client.createCollection({
                name: KNOWLEDGE_COLLECTION,
                metadata: { "hnsw:space": "cosine" }
            });
        }

        console.log('ChromaDB collections initialized successfully');
        return true;
    } catch (error) {
        console.error('Failed to initialize ChromaDB:', error);
        return false;
    }
};

// Store conversation message in ChromaDB
export const storeConversationMemory = async (userId, sessionId, message, embedding) => {
    try {
        if (!conversationCollection) {
            await initializeChroma();
        }

        const messageId = `${userId}_${sessionId}_${Date.now()}`;
        
        await conversationCollection.add({
            ids: [messageId],
            embeddings: [embedding],
            documents: [message.content],
            metadatas: [{
                userId: userId,
                sessionId: sessionId,
                role: message.role,
                timestamp: message.timestamp || new Date().toISOString(),
                messageType: 'conversation'
            }]
        });

        return messageId;
    } catch (error) {
        console.error('Error storing conversation memory:', error);
        throw error;
    }
};

// Store finance knowledge in ChromaDB
export const storeFinanceKnowledge = async (knowledgeItem, embedding) => {
    try {
        if (!knowledgeCollection) {
            await initializeChroma();
        }

        const knowledgeId = `finance_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        
        await knowledgeCollection.add({
            ids: [knowledgeId],
            embeddings: [embedding],
            documents: [knowledgeItem.content],
            metadatas: [{
                title: knowledgeItem.title,
                category: knowledgeItem.category || 'finance',
                source: knowledgeItem.metadata?.source || 'manual',
                tags: JSON.stringify(knowledgeItem.metadata?.tags || []),
                relevanceScore: knowledgeItem.metadata?.relevanceScore || 1.0,
                createdAt: new Date().toISOString()
            }]
        });

        return knowledgeId;
    } catch (error) {
        console.error('Error storing finance knowledge:', error);
        throw error;
    }
};

// Search similar conversations using ChromaDB
export const searchSimilarConversations = async (userId, queryEmbedding, currentSessionId, limit = 5) => {
    try {
        if (!conversationCollection) {
            await initializeChroma();
        }

        const results = await conversationCollection.query({
            queryEmbeddings: [queryEmbedding],
            nResults: limit * 2, // Get more to filter out current session
            where: {
                userId: userId,
                sessionId: { "$ne": currentSessionId }
            }
        });

        return results.documents[0]?.map((doc, index) => ({
            content: doc,
            similarity: 1 - results.distances[0][index], // Convert distance to similarity
            metadata: results.metadatas[0][index],
            role: results.metadatas[0][index].role,
            timestamp: results.metadatas[0][index].timestamp
        })).filter(item => item.similarity > 0.7).slice(0, limit) || [];

    } catch (error) {
        console.error('Error searching similar conversations:', error);
        return [];
    }
};

// Search relevant finance knowledge using ChromaDB
export const searchFinanceKnowledge = async (queryEmbedding, limit = 3) => {
    try {
        if (!knowledgeCollection) {
            await initializeChroma();
        }

        const results = await knowledgeCollection.query({
            queryEmbeddings: [queryEmbedding],
            nResults: limit,
            where: {
                category: "finance"
            }
        });

        return results.documents[0]?.map((doc, index) => ({
            content: doc,
            similarity: 1 - results.distances[0][index],
            title: results.metadatas[0][index].title,
            category: results.metadatas[0][index].category,
            source: results.metadatas[0][index].source,
            tags: JSON.parse(results.metadatas[0][index].tags || '[]')
        })).filter(item => item.similarity > 0.6) || [];

    } catch (error) {
        console.error('Error searching finance knowledge:', error);
        return [];
    }
};

// Document chunking function for finance documents
export const chunkFinanceDocument = (document, chunkSize = 500, overlap = 50) => {
    const text = document.content || document;
    const chunks = [];
    
    // Split by sentences first
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    
    let currentChunk = '';
    let currentSize = 0;
    
    for (const sentence of sentences) {
        const sentenceSize = sentence.trim().length;
        
        if (currentSize + sentenceSize > chunkSize && currentChunk.length > 0) {
            // Save current chunk
            chunks.push({
                content: currentChunk.trim(),
                metadata: {
                    ...document.metadata,
                    chunkIndex: chunks.length,
                    originalLength: text.length
                }
            });
            
            // Start new chunk with overlap
            const overlapText = currentChunk.slice(-overlap);
            currentChunk = overlapText + ' ' + sentence.trim();
            currentSize = currentChunk.length;
        } else {
            currentChunk += (currentChunk ? ' ' : '') + sentence.trim();
            currentSize = currentChunk.length;
        }
    }
    
    // Add the last chunk
    if (currentChunk.trim().length > 0) {
        chunks.push({
            content: currentChunk.trim(),
            metadata: {
                ...document.metadata,
                chunkIndex: chunks.length,
                originalLength: text.length
            }
        });
    }
    
    return chunks;
};

// Bulk add finance knowledge with chunking
export const addFinanceKnowledgeWithChunking = async (documents) => {
    try {
        const results = [];
        
        for (const doc of documents) {
            const chunks = chunkFinanceDocument(doc);
            
            for (const chunk of chunks) {
                const embedding = await generateEmbedding(chunk.content);
                const knowledgeId = await storeFinanceKnowledge(chunk, embedding);
                results.push(knowledgeId);
            }
        }
        
        return results;
    } catch (error) {
        console.error('Error adding chunked finance knowledge:', error);
        throw error;
    }
};

// Get collection statistics
export const getChromaStats = async () => {
    try {
        const conversationCount = await conversationCollection?.count() || 0;
        const knowledgeCount = await knowledgeCollection?.count() || 0;
        
        return {
            conversationMemories: conversationCount,
            financeKnowledge: knowledgeCount,
            status: 'connected'
        };
    } catch (error) {
        return {
            conversationMemories: 0,
            financeKnowledge: 0,
            status: 'error',
            error: error.message
        };
    }
};
