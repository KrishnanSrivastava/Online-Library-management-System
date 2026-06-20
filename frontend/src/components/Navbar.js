import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-primary-700 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="text-2xl font-bold">
              📚 Library Management
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <span className="text-sm">
                  Welcome, {user.name} ({user.role})
                </span>
                {user.role === 'admin' && (
                  <>
                    <Link
                      to="/admin"
                      className="hover:text-primary-200 px-3 py-2 rounded-md"
                    >
                      Admin Dashboard
                    </Link>

                    <Link
                      to="/admin/books"
                      className="hover:text-primary-200 px-3 py-2 rounded-md"
                    >
                      Book Management
                    </Link>
                  </>
                )}
                <Link to="/dashboard" className="hover:text-primary-200 px-3 py-2 rounded-md">
                  My Dashboard
                </Link>
                <Link to="/books" className="hover:text-primary-200 px-3 py-2 rounded-md">
                  Browse Books
                </Link>
                <button
                  onClick={handleLogout}
                  className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-md text-sm font-medium"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="hover:text-primary-200 px-3 py-2 rounded-md">
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-white text-primary-700 hover:bg-primary-100 px-4 py-2 rounded-md text-sm font-medium"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
