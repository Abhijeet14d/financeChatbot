import { generateEmbedding, calculateSimilarity } from './aiService.js';
import { searchSimilarConversations, searchFinanceKnowledge } from './chromaService.js';

// Evaluation metrics for RAG system
class RAGEvaluator {
    constructor() {
        this.metrics = {
            retrievalAccuracy: [],
            responseLatency: [],
            relevanceScores: [],
            contextUtilization: [],
            memoryRecall: []
        };
    }

    // Measure retrieval accuracy
    async evaluateRetrievalAccuracy(query, expectedRelevantDocs, actualRetrievedDocs) {
        const relevantRetrieved = actualRetrievedDocs.filter(doc => 
            expectedRelevantDocs.some(expected => 
                calculateSimilarity(doc.embedding, expected.embedding) > 0.8
            )
        );
        
        const precision = relevantRetrieved.length / actualRetrievedDocs.length;
        const recall = relevantRetrieved.length / expectedRelevantDocs.length;
        const f1Score = 2 * (precision * recall) / (precision + recall);
        
        this.metrics.retrievalAccuracy.push({
            query,
            precision,
            recall,
            f1Score,
            timestamp: new Date()
        });
        
        return { precision, recall, f1Score };
    }

    // Measure response latency
    measureLatency(startTime, endTime, operation) {
        const latency = endTime - startTime;
        this.metrics.responseLatency.push({
            operation,
            latency,
            timestamp: new Date()
        });
        return latency;
    }

    // Evaluate relevance scores
    evaluateRelevance(query, retrievedDocs) {
        const relevanceScores = retrievedDocs.map(doc => ({
            document: doc.content.substring(0, 100),
            relevanceScore: doc.similarity || 0,
            isRelevant: (doc.similarity || 0) > 0.6
        }));
        
        this.metrics.relevanceScores.push({
            query,
            scores: relevanceScores,
            averageRelevance: relevanceScores.reduce((sum, item) => sum + item.relevanceScore, 0) / relevanceScores.length,
            timestamp: new Date()
        });
        
        return relevanceScores;
    }

    // Evaluate context utilization
    evaluateContextUtilization(userQuery, retrievedContext, generatedResponse) {
        let contextUsed = 0;
        const contextTerms = retrievedContext.flatMap(ctx => 
            ctx.content.toLowerCase().split(/\s+/).filter(word => word.length > 3)
        );
        
        const responseWords = generatedResponse.toLowerCase().split(/\s+/);
        const usedTerms = contextTerms.filter(term => 
            responseWords.some(word => word.includes(term))
        );
        
        contextUsed = usedTerms.length / contextTerms.length;
        
        this.metrics.contextUtilization.push({
            query: userQuery,
            contextUtilization: contextUsed,
            usedTermsCount: usedTerms.length,
            totalTermsCount: contextTerms.length,
            timestamp: new Date()
        });
        
        return contextUsed;
    }

    // Evaluate memory recall
    async evaluateMemoryRecall(userId, currentQuery, sessionId) {
        const startTime = Date.now();
        
        try {
            const queryEmbedding = await generateEmbedding(currentQuery);
            const similarConversations = await searchSimilarConversations(userId, queryEmbedding, sessionId, 5);
            
            const endTime = Date.now();
            const latency = this.measureLatency(startTime, endTime, 'memory_recall');
            
            const memoryRecallScore = {
                query: currentQuery,
                recalledMemories: similarConversations.length,
                averageSimilarity: similarConversations.reduce((sum, conv) => sum + conv.similarity, 0) / similarConversations.length || 0,
                latency,
                timestamp: new Date()
            };
            
            this.metrics.memoryRecall.push(memoryRecallScore);
            return memoryRecallScore;
            
        } catch (error) {
            console.error('Error evaluating memory recall:', error);
            return null;
        }
    }

    // Comprehensive RAG evaluation
    async evaluateRAGResponse(userId, query, sessionId, response, retrievedContext) {
        const startTime = Date.now();
        
        try {
            // Evaluate different aspects
            const memoryRecall = await this.evaluateMemoryRecall(userId, query, sessionId);
            const relevanceScores = this.evaluateRelevance(query, retrievedContext);
            const contextUtilization = this.evaluateContextUtilization(query, retrievedContext, response);
            
            const endTime = Date.now();
            const totalLatency = endTime - startTime;
            
            const evaluation = {
                query,
                response: response.substring(0, 200) + '...',
                memoryRecall,
                relevanceScores,
                contextUtilization,
                totalLatency,
                timestamp: new Date(),
                overallScore: this.calculateOverallScore(memoryRecall, relevanceScores, contextUtilization)
            };
            
            return evaluation;
        } catch (error) {
            console.error('Error in comprehensive RAG evaluation:', error);
            return null;
        }
    }

    // Calculate overall RAG performance score
    calculateOverallScore(memoryRecall, relevanceScores, contextUtilization) {
        const memoryScore = memoryRecall ? (memoryRecall.averageSimilarity * 0.3) : 0;
        const relevanceScore = (relevanceScores.reduce((sum, item) => sum + item.relevanceScore, 0) / relevanceScores.length) * 0.4;
        const contextScore = contextUtilization * 0.3;
        
        return memoryScore + relevanceScore + contextScore;
    }

    // Get performance summary
    getPerformanceSummary() {
        const summary = {
            totalEvaluations: this.metrics.memoryRecall.length,
            averageLatency: this.metrics.responseLatency.reduce((sum, item) => sum + item.latency, 0) / this.metrics.responseLatency.length || 0,
            averageRelevance: this.metrics.relevanceScores.reduce((sum, item) => sum + item.averageRelevance, 0) / this.metrics.relevanceScores.length || 0,
            averageContextUtilization: this.metrics.contextUtilization.reduce((sum, item) => sum + item.contextUtilization, 0) / this.metrics.contextUtilization.length || 0,
            averageMemoryRecall: this.metrics.memoryRecall.reduce((sum, item) => sum + item.averageSimilarity, 0) / this.metrics.memoryRecall.length || 0,
            lastUpdated: new Date()
        };
        
        return summary;
    }

    // Reset metrics
    resetMetrics() {
        this.metrics = {
            retrievalAccuracy: [],
            responseLatency: [],
            relevanceScores: [],
            contextUtilization: [],
            memoryRecall: []
        };
    }
}

// Create singleton instance
export const ragEvaluator = new RAGEvaluator();

// Finance domain specific evaluation tests
export const financeEvaluationQueries = [
    {
        query: "What is a good investment strategy for beginners?",
        expectedTopics: ["diversification", "risk tolerance", "stocks", "bonds"],
        category: "investment_advice"
    },
    {
        query: "How much should I save for emergency fund?",
        expectedTopics: ["3-6 months", "expenses", "savings", "emergency"],
        category: "financial_planning"
    },
    {
        query: "What affects my credit score?",
        expectedTopics: ["payment history", "credit utilization", "credit length"],
        category: "credit_management"
    },
    {
        query: "Should I contribute to 401k or IRA?",
        expectedTopics: ["employer match", "tax advantages", "retirement"],
        category: "retirement_planning"
    },
    {
        query: "What is the difference between stocks and bonds?",
        expectedTopics: ["ownership", "debt", "risk", "returns"],
        category: "investment_basics"
    }
];

// Run evaluation suite
export const runFinanceEvaluationSuite = async (userId, sessionId) => {
    const results = [];
    
    for (const testCase of financeEvaluationQueries) {
        try {
            const queryEmbedding = await generateEmbedding(testCase.query);
            const knowledgeResults = await searchFinanceKnowledge(queryEmbedding, 3);
            const memoryResults = await searchSimilarConversations(userId, queryEmbedding, sessionId, 3);
            
            const evaluation = await ragEvaluator.evaluateRAGResponse(
                userId, 
                testCase.query, 
                sessionId, 
                "Sample response for evaluation", 
                [...knowledgeResults, ...memoryResults]
            );
            
            results.push({
                testCase,
                evaluation,
                knowledgeRetrieved: knowledgeResults.length,
                memoryRetrieved: memoryResults.length
            });
            
        } catch (error) {
            console.error(`Error evaluating query: ${testCase.query}`, error);
        }
    }
    
    return {
        results,
        summary: ragEvaluator.getPerformanceSummary(),
        timestamp: new Date()
    };
};
