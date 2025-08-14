import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';
import { authAPI } from '../utils/api';

const Profile = () => {
  const { user, logout } = useAuth();
  const { conversations } = useChat();
  const [geminiStatus, setGeminiStatus] = useState(null);
  const [testing, setTesting] = useState(false);

  const testGeminiConnection = async () => {
    setTesting(true);
    try {
      const response = await authAPI.testGemini();
      setGeminiStatus({
        success: true,
        message: response.data.testResponse
      });
    } catch (error) {
      setGeminiStatus({
        success: false,
        message: error.response?.data?.message || 'Connection failed'
      });
    } finally {
      setTesting(false);
    }
  };

  const totalMessages = conversations.reduce((total, conv) => total + conv.messageCount, 0);

  return (
    <div className="min-h-screen bg-dark-50">
      {/* Header */}
      <div className="bg-dark-100 border-b border-dark-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex justify-between items-center py-8">
            <div>
              <h1 className="text-3xl font-bold text-dark-900">Account Profile</h1>
              <p className="text-dark-600 mt-1">Manage your Finance AI Advisor settings</p>
            </div>
            <Link
              to="/dashboard"
              className="btn-secondary"
            >
              ← Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto py-12 px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* User Information */}
          <div className="card p-8">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-finance-100 rounded-full flex items-center justify-center mr-4">
                <div className="w-6 h-6 bg-finance-600 rounded"></div>
              </div>
              <h2 className="text-xl font-semibold text-dark-900">User Information</h2>
            </div>
            <div className="space-y-6">
              <div>
                <label className="text-sm font-medium text-dark-600 uppercase tracking-wide">Full Name</label>
                <p className="mt-2 text-xl font-medium text-dark-900">{user?.name}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-dark-600 uppercase tracking-wide">Email Address</label>
                <p className="mt-2 text-lg text-dark-800">{user?.email}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-dark-600 uppercase tracking-wide">Member Since</label>
                <p className="mt-2 text-dark-700">
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  }) : 'Recently joined'}
                </p>
              </div>
            </div>
          </div>

          {/* Chat Statistics */}
          <div className="card p-8">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-finance-100 rounded-full flex items-center justify-center mr-4">
                <div className="w-6 h-6 bg-finance-600 rounded"></div>
              </div>
              <h2 className="text-xl font-semibold text-dark-900">Activity Statistics</h2>
            </div>
            <div className="space-y-6">
              <div className="flex justify-between items-center p-4 bg-dark-50 rounded-lg">
                <span className="font-medium text-dark-700">Total Conversations</span>
                <span className="text-2xl font-bold text-finance-600">{conversations.length}</span>
              </div>
              <div className="flex justify-between items-center p-4 bg-dark-50 rounded-lg">
                <span className="font-medium text-dark-700">Total Messages</span>
                <span className="text-2xl font-bold text-finance-600">{totalMessages}</span>
              </div>
              <div className="flex justify-between items-center p-4 bg-dark-50 rounded-lg">
                <span className="font-medium text-dark-700">Average Messages per Chat</span>
                <span className="text-2xl font-bold text-finance-600">
                  {conversations.length > 0 ? Math.round(totalMessages / conversations.length) : 0}
                </span>
              </div>
            </div>
          </div>

          {/* System Status */}
          <div className="card p-8">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-finance-100 rounded-full flex items-center justify-center mr-4">
                <div className="w-6 h-6 bg-finance-600 rounded"></div>
              </div>
              <h2 className="text-xl font-semibold text-dark-900">System Status</h2>
            </div>
            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-dark-50 rounded-lg">
                <span className="font-medium text-dark-700">AI Connection Status</span>
                <button
                  onClick={testGeminiConnection}
                  disabled={testing}
                  className="btn-primary text-sm px-4 py-2 disabled:opacity-50"
                >
                  {testing ? 'Testing...' : 'Test Connection'}
                </button>
              </div>
              
              {geminiStatus && (
                <div className={`p-4 rounded-lg border ${
                  geminiStatus.success 
                    ? 'bg-green-50 border-green-200 text-green-800' 
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}>
                  <p className="font-medium">
                    {geminiStatus.success ? '✅ Connection Successful' : '❌ Connection Failed'}
                  </p>
                  <p className="text-sm mt-1">{geminiStatus.message}</p>
                </div>
              )}

              <div className="space-y-3 mt-6">
                <div className="flex items-center text-sm">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                  <span className="text-dark-700">Memory system active</span>
                </div>
                <div className="flex items-center text-sm">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                  <span className="text-dark-700">RAG (Retrieval-Augmented Generation) enabled</span>
                </div>
                <div className="flex items-center text-sm">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                  <span className="text-dark-700">Cross-session conversation memory</span>
                </div>
                <div className="flex items-center text-sm">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                  <span className="text-dark-700">Vector similarity search</span>
                </div>
              </div>
            </div>
          </div>

          {/* Account Actions */}
          <div className="card p-8">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-finance-100 rounded-full flex items-center justify-center mr-4">
                <div className="w-6 h-6 bg-finance-600 rounded"></div>
              </div>
              <h2 className="text-xl font-semibold text-dark-900">Account Actions</h2>
            </div>
            <div className="space-y-6">
              <button
                onClick={logout}
                className="w-full px-6 py-4 bg-red-600 text-white rounded-lg hover:bg-red-700 transition duration-200 font-medium"
              >
                Sign Out of Account
              </button>
              
              <div className="p-4 bg-finance-50 rounded-lg">
                <h4 className="font-medium text-finance-800 mb-2">Data Security</h4>
                <div className="space-y-2 text-sm text-finance-700">
                  <p>🔒 All conversations are securely encrypted</p>
                  <p>� Your data persists across sessions</p>
                  <p>🛡️ Privacy-first design with local processing</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;