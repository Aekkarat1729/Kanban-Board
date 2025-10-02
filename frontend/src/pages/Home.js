import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="container">
      <div className="home-container">
        <div className="home-hero">
          <h1>ClickNext Kanban</h1>
          <p>Hello My Name is Aekkarat Chaisong</p>
          <p>Student Form Collage of Computing</p>
          <p>Khon Kaen University</p>
          
          {user ? (
            <div>
              <p style={{ fontSize: '16px', fontWeight: '500', color: 'var(--color-secondary)', marginBottom: 'var(--space-lg)' }}>
                Welcome back, {user.name || user.email}! Ready to manage your projects?
              </p>
              <div className="home-buttons">
                <Link to="/boards" className="btn btn-primary">
                  My Boards
                </Link>
              </div>
            </div>
          ) : (
            <div>
              <p style={{ fontSize: '16px', marginBottom: 'var(--space-lg)' }}>
                Please login or register to start managing your projects.
              </p>
              <div className="home-buttons">
                <Link to="/login" className="btn btn-secondary">
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary">
                  Register
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
