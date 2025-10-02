import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="container">
        <Link to="/" className="navbar-brand">
          <img 
            src="/clicknext_logo2x.png" 
            alt="ClickNext" 
            style={{ height: '60px', width: 'auto' }}
          />
        </Link>
        <ul className="navbar-nav">
          {user ? (
            <>
              <li>
                <Link to="/boards" className="nav-link">
                  Boards
                </Link>
              </li>
              <li>
                <Link to="/profile" className="nav-link">
                  Profile
                </Link>
              </li>
              <li>
                <NotificationBell />
              </li>
              <li>
                <span className="nav-user">
                  {user.name || user.email}
                </span>
              </li>
              <li>
                <button 
                  onClick={logout} 
                  className="btn btn-ghost btn-sm"
                >
                  Logout
                </button>
              </li>
            </>
          ) : (
            <>
              <li>
                <Link to="/login" className="nav-link">
                  Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Register
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
