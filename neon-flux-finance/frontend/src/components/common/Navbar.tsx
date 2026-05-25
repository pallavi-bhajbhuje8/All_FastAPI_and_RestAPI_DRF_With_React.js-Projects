import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { IoLogOutOutline } from 'react-icons/io5';
import { useAuthStore } from '../../store/authStore';

export const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/transactions', label: 'Transactions' },
    { path: '/budgets', label: 'Budgets' },
    { path: '/goals', label: 'Goals' },
    { path: '/analytics', label: 'Analytics' },
  ];

  return (
    <nav className="glass border-b border-neon-cyan/20">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <h1 className="font-orbitron text-2xl font-black text-neon-cyan neon-text">
              NEON FLUX
            </h1>
            <div className="hidden md:flex gap-1">
              {navItems.map((item) => (
                <motion.button
                  key={item.path}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate(item.path)}
                  className={`px-4 py-2 rounded-lg font-orbitron text-sm transition-colors ${
                    location.pathname === item.path
                      ? 'bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/50'
                      : 'text-gray-400 hover:text-neon-cyan'
                  }`}
                >
                  {item.label}
                </motion.button>
              ))}
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleLogout}
            className="flex items-center gap-2 text-neon-magenta hover:text-neon-cyan transition-colors"
          >
            <IoLogOutOutline size={20} />
            <span className="font-orbitron text-sm">Logout</span>
          </motion.button>
        </div>
      </div>
    </nav>
  );
};