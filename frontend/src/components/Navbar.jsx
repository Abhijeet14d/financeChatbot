import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = ({ onToggleSidebar, sidebarOpen }) => {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-dark-100 border-b border-dark-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={onToggleSidebar}
            className="p-2 rounded-lg text-dark-600 hover:text-dark-900 hover:bg-dark-200 focus:outline-none focus:ring-2 focus:ring-finance-500 transition-all duration-200"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-finance-600 rounded-lg flex items-center justify-center">
              <div className="w-4 h-4 bg-white rounded"></div>
            </div>
            <h1 className="text-xl font-bold text-dark-900">
              Finance AI Advisor
            </h1>
          </div>
        </div>

        <div className="flex items-center space-x-6">
          <span className="text-sm text-dark-600 font-medium">
            Welcome, <span className="text-finance-600">{user?.name}</span>
          </span>
          
          <Link
            to="/profile"
            className="text-dark-700 hover:text-finance-600 px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 hover:bg-dark-200"
          >
            Profile
          </Link>
          
          <button
            onClick={logout}
            className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-lg text-sm font-medium transition duration-200 shadow-sm hover:shadow-md"
          >
            Sign Out
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
