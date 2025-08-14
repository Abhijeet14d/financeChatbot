import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';
import ConversationSidebar from '../components/ConversationSidebar';
import ChatInterface from '../components/ChatInterface';
import Navbar from '../components/Navbar';

const Dashboard = () => {
  const { user } = useAuth();
  const { currentSession } = useChat();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="h-screen flex bg-dark-50">
      {/* Sidebar */}
      <ConversationSidebar 
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        <Navbar 
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          sidebarOpen={sidebarOpen}
        />
        
        <div className="flex-1 overflow-hidden">
          {currentSession ? (
            <ChatInterface />
          ) : (
            <div className="h-full flex items-center justify-center bg-dark-50">
              <div className="text-center max-w-2xl mx-auto p-12">
                <div className="mb-8">
                  <div className="w-20 h-20 bg-finance-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <div className="w-10 h-10 bg-finance-600 rounded-lg"></div>
                  </div>
                  <h2 className="text-3xl font-bold text-dark-900 mb-4">
                    Welcome back, <span className="text-finance-600">{user?.name}</span>!
                  </h2>
                  <p className="text-lg text-dark-600 mb-8 leading-relaxed">
                    Your personal finance AI advisor is ready. Start a new conversation or 
                    continue from where you left off to get expert financial insights.
                  </p>
                </div>
                
                <div className="grid md:grid-cols-3 gap-6 mb-8">
                  <div className="card p-6 text-center hover:shadow-lg transition-all duration-200">
                    <div className="w-12 h-12 bg-finance-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                      <div className="w-6 h-6 bg-finance-600 rounded"></div>
                    </div>
                    <h3 className="font-semibold text-dark-800 mb-2">Conversation Memory</h3>
                    <p className="text-sm text-dark-600">Remembers your financial context and goals</p>
                  </div>
                  
                  <div className="card p-6 text-center hover:shadow-lg transition-all duration-200">
                    <div className="w-12 h-12 bg-finance-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                      <div className="w-6 h-6 bg-finance-600 rounded"></div>
                    </div>
                    <h3 className="font-semibold text-dark-800 mb-2">Expert Knowledge</h3>
                    <p className="text-sm text-dark-600">Access to comprehensive financial database</p>
                  </div>
                  
                  <div className="card p-6 text-center hover:shadow-lg transition-all duration-200">
                    <div className="w-12 h-12 bg-finance-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                      <div className="w-6 h-6 bg-finance-600 rounded"></div>
                    </div>
                    <h3 className="font-semibold text-dark-800 mb-2">AI-Powered Insights</h3>
                    <p className="text-sm text-dark-600">Intelligent responses from Gemini 2.0 Flash</p>
                  </div>
                </div>
                
                <div className="text-center">
                  <p className="text-sm text-dark-500 mb-4">Ready to make smarter financial decisions?</p>
                  <div className="flex justify-center gap-4">
                    <div className="px-4 py-2 bg-finance-50 text-finance-700 rounded-lg text-sm font-medium">
                      Select a conversation or start chatting
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;