import React, { createContext, useContext, useState, useEffect } from 'react';
import { chatAPI } from '../utils/api';
import { useAuth } from './AuthContext';

const ChatContext = createContext();

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};

export const ChatProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [conversationsLoading, setConversationsLoading] = useState(false);

  // Load conversations when user is authenticated
  useEffect(() => {
    if (isAuthenticated) {
      loadConversations();
    } else {
      setConversations([]);
      setCurrentSession(null);
      setMessages([]);
    }
  }, [isAuthenticated]);

  const loadConversations = async () => {
    try {
      setConversationsLoading(true);
      const response = await chatAPI.getConversations();
      setConversations(response.data.conversations);
    } catch (error) {
      console.error('Error loading conversations:', error);
    } finally {
      setConversationsLoading(false);
    }
  };

  const startNewConversation = async () => {
    try {
      const response = await chatAPI.startConversation();
      const { sessionId } = response.data;
      
      setCurrentSession(sessionId);
      setMessages([]);
      
      // Reload conversations to include the new one
      await loadConversations();
      
      return sessionId;
    } catch (error) {
      console.error('Error starting conversation:', error);
      throw error;
    }
  };

  const sendMessage = async (message) => {
    if (!currentSession) {
      throw new Error('No active conversation');
    }

    try {
      setLoading(true);
      
      // Add user message immediately
      const userMessage = {
        role: 'user',
        content: message,
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, userMessage]);

      // Send to backend
      const response = await chatAPI.sendMessage(currentSession, message);
      const { message: aiResponse } = response.data;

      // Add AI response
      const aiMessage = {
        role: 'assistant',
        content: aiResponse,
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, aiMessage]);

      // Update conversations list
      await loadConversations();

    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const loadConversation = async (sessionId) => {
    try {
      setLoading(true);
      const response = await chatAPI.getHistory(sessionId);
      const { messages: conversationMessages } = response.data;
      
      setCurrentSession(sessionId);
      setMessages(conversationMessages);
    } catch (error) {
      console.error('Error loading conversation:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const deleteConversation = async (sessionId) => {
    try {
      await chatAPI.deleteConversation(sessionId);
      
      // Remove from local state
      setConversations(prev => prev.filter(conv => conv.sessionId !== sessionId));
      
      // If it's the current conversation, clear it
      if (currentSession === sessionId) {
        setCurrentSession(null);
        setMessages([]);
      }
    } catch (error) {
      console.error('Error deleting conversation:', error);
      throw error;
    }
  };

  const value = {
    conversations,
    currentSession,
    messages,
    loading,
    conversationsLoading,
    startNewConversation,
    sendMessage,
    loadConversation,
    deleteConversation,
    loadConversations,
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
};
