import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-50 via-dark-100 to-finance-50">
      <div className="container mx-auto px-6 py-20">
        <div className="text-center">
          <div className="mb-8">
            <h1 className="text-6xl font-bold text-dark-900 mb-4 leading-tight">
              Finance AI Advisor
            </h1>
            <div className="w-24 h-1 bg-finance-600 mx-auto rounded-full"></div>
          </div>
          
          <p className="text-xl text-dark-700 mb-12 max-w-3xl mx-auto leading-relaxed">
            Advanced conversational AI for financial insights. Get personalized financial advice, 
            market analysis, and investment guidance with memory-powered conversations that understand your context.
          </p>
          
          <div className="grid md:grid-cols-3 gap-8 mb-16 max-w-4xl mx-auto">
            <div className="card p-8 text-center hover:shadow-lg transition-all duration-200">
              <div className="w-12 h-12 bg-finance-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <div className="w-6 h-6 bg-finance-600 rounded"></div>
              </div>
              <h3 className="text-lg font-semibold text-dark-800 mb-2">Intelligent Memory</h3>
              <p className="text-dark-600">Remembers your financial goals and preferences across sessions</p>
            </div>
            
            <div className="card p-8 text-center hover:shadow-lg transition-all duration-200">
              <div className="w-12 h-12 bg-finance-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <div className="w-6 h-6 bg-finance-600 rounded"></div>
              </div>
              <h3 className="text-lg font-semibold text-dark-800 mb-2">Expert Knowledge</h3>
              <p className="text-dark-600">Access to comprehensive financial knowledge base and market data</p>
            </div>
            
            <div className="card p-8 text-center hover:shadow-lg transition-all duration-200">
              <div className="w-12 h-12 bg-finance-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <div className="w-6 h-6 bg-finance-600 rounded"></div>
              </div>
              <h3 className="text-lg font-semibold text-dark-800 mb-2">Personalized Advice</h3>
              <p className="text-dark-600">Tailored financial strategies based on your unique situation</p>
            </div>
          </div>
          
          <div className="mb-12">
            {isAuthenticated ? (
              <div className="space-y-6">
                <p className="text-xl text-dark-700">Welcome back, <span className="font-semibold text-finance-700">{user?.name}</span>!</p>
                <Link
                  to="/dashboard"
                  className="btn-primary inline-block text-lg px-12 py-4"
                >
                  Continue Conversation
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex gap-4 justify-center">
                  <Link
                    to="/login"
                    className="btn-primary text-lg px-12 py-4"
                  >
                    Get Started
                  </Link>
                  <Link
                    to="/register"
                    className="btn-secondary text-lg px-12 py-4"
                  >
                    Create Account
                  </Link>
                </div>
                <p className="text-sm text-dark-500">Join thousands of users making smarter financial decisions</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;