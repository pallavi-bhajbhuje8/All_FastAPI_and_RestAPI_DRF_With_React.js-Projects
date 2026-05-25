import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button';

export const Landing: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-cyber-darker grid-bg scanlines relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute -top-40 -left-40 w-96 h-96 bg-neon-cyan/10 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            rotate: [360, 180, 0],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute -bottom-40 -right-40 w-96 h-96 bg-neon-magenta/10 rounded-full blur-3xl"
        />
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-20">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-20"
        >
          <h1 className="font-orbitron text-7xl font-black mb-6 neon-text text-neon-cyan">
            NEON FLUX
          </h1>
          <p className="text-2xl text-neon-magenta font-orbitron">
            FINANCE TRACKER
          </p>
          <div className="mt-4 h-1 w-32 mx-auto bg-gradient-to-r from-neon-cyan via-neon-magenta to-neon-lime" />
        </motion.div>

        {/* Hero Section */}
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-5xl font-orbitron font-bold mb-6 bg-gradient-to-r from-neon-cyan via-neon-magenta to-neon-lime bg-clip-text text-transparent">
              Track Your Finances in Cyberpunk Style
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
              Experience the future of personal finance management with real-time analytics,
              AI-powered insights, and a stunning neon interface that makes budgeting feel like art.
            </p>
          </motion.div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            {[
              {
                icon: '💰',
                title: 'Smart Budgeting',
                description: 'Set budgets and track spending with intelligent alerts',
                color: 'neon-cyan'
              },
              {
                icon: '📊',
                title: 'Visual Analytics',
                description: 'Beautiful charts and real-time insights at your fingertips',
                color: 'neon-magenta'
              },
              {
                icon: '🎯',
                title: 'Savings Goals',
                description: 'Set and achieve financial goals with progress tracking',
                color: 'neon-lime'
              },
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + index * 0.2, duration: 0.6 }}
                whileHover={{ y: -10 }}
                className="glass rounded-xl p-8 text-center glass-hover card-glow"
              >
                <div className="text-6xl mb-4">{feature.icon}</div>
                <h3 className={`font-orbitron text-xl font-bold mb-3 text-${feature.color}`}>
                  {feature.title}
                </h3>
                <p className="text-gray-300">{feature.description}</p>
              </motion.div>
            ))}
          </div>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.6 }}
            className="flex justify-center gap-6"
          >
            <Button
              variant="primary"
              onClick={() => navigate('/register')}
              className="text-lg px-12 py-4"
            >
              Get Started
            </Button>
            <Button
              variant="secondary"
              onClick={() => navigate('/login')}
              className="text-lg px-12 py-4"
            >
              Sign In
            </Button>
          </motion.div>
        </div>

        {/* Stats Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 0.8 }}
          className="mt-32 grid grid-cols-3 gap-8 max-w-4xl mx-auto"
        >
          {[
            { value: '10K+', label: 'Active Users' },
            { value: '$5M+', label: 'Tracked' },
            { value: '99.9%', label: 'Uptime' },
          ].map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-5xl font-orbitron font-black text-neon-cyan mb-2 neon-text">
                {stat.value}
              </div>
              <div className="text-gray-400 uppercase tracking-wider text-sm">
                {stat.label}
              </div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Footer scanline */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-neon-cyan to-transparent opacity-50" />
    </div>
  );
};