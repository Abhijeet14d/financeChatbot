import React from 'react';
import { useChat } from '../context/ChatContext';

const ConversationSidebar = ({ isOpen, onToggle }) => {
  const { 
    conversations, 
    currentSession, 
    conversationsLoading,
    startNewConversation, 
    loadConversation, 
    deleteConversation 
  } = useChat();

  const handleNewChat = async () => {
    try {
      await startNewConversation();
    } catch (error) {
      console.error('Failed to start new conversation:', error);
    }
  };

  const handleDeleteConversation = async (e, sessionId) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this conversation?')) {
      try {
        await deleteConversation(sessionId);
      } catch (error) {
        console.error('Failed to delete conversation:', error);
      }
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Today';
    if (diffDays === 2) return 'Yesterday';
    if (diffDays <= 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className={`${isOpen ? 'w-80' : 'w-0'} transition-all duration-300 sidebar flex flex-col overflow-hidden`}>
      {isOpen && (
        <>
          {/* Header */}
          <div className="p-6 border-b border-dark-200">
            <button
              onClick={handleNewChat}
              className="btn-primary w-full flex items-center justify-center space-x-2"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span>New Financial Chat</span>
            </button>
          </div>

          {/* Conversations List */}
          <div className="flex-1 overflow-y-auto">
            {conversationsLoading ? (
              <div className="p-6 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-finance-600 mx-auto"></div>
                <p className="text-sm text-dark-600 mt-3">Loading conversations...</p>
              </div>
            ) : conversations.length === 0 ? (
              <div className="p-6 text-center text-dark-600">
                <div className="w-16 h-16 bg-finance-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <div className="w-8 h-8 bg-finance-600 rounded"></div>
                </div>
                <p className="font-medium mb-2">No conversations yet</p>
                <p className="text-sm text-dark-500">Start your first financial consultation!</p>
              </div>
            ) : (
              <div className="space-y-2 p-4">
                {conversations.map((conversation) => (
                  <div
                    key={conversation.sessionId}
                    onClick={() => loadConversation(conversation.sessionId)}
                    className={`p-4 rounded-xl cursor-pointer group hover:bg-dark-200 transition-all duration-200 ${
                      currentSession === conversation.sessionId 
                        ? 'bg-finance-50 border border-finance-200 shadow-sm' 
                        : 'bg-dark-50 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium truncate ${
                          currentSession === conversation.sessionId ? 'text-finance-800' : 'text-dark-800'
                        }`}>
                          {conversation.title || 'Financial Consultation'}
                        </p>
                        <p className="text-xs text-dark-500 mt-1 font-medium">
                          {formatDate(conversation.lastActive)}
                        </p>
                        {conversation.lastMessage && (
                          <p className="text-xs text-dark-400 mt-2 truncate leading-relaxed">
                            {conversation.lastMessage}
                          </p>
                        )}
                        <div className="flex items-center mt-2 space-x-3">
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            currentSession === conversation.sessionId 
                              ? 'bg-finance-100 text-finance-700' 
                              : 'bg-dark-200 text-dark-600'
                          }`}>
                            {conversation.messageCount} messages
                          </span>
                        </div>
                      </div>
                      
                      <button
                        onClick={(e) => handleDeleteConversation(e, conversation.sessionId)}
                        className="opacity-0 group-hover:opacity-100 p-2 text-dark-400 hover:text-red-600 transition-all duration-200 rounded-lg hover:bg-red-50"
                        title="Delete conversation"
                      >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {/* Footer */}
          <div className="p-4 border-t border-dark-200">
            <div className="text-xs text-dark-500 space-y-1">
              <p className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                AI Memory Active
              </p>
              <p className="flex items-center">
                <div className="w-2 h-2 bg-finance-500 rounded-full mr-2"></div>
                Finance Knowledge Ready
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ConversationSidebar;
