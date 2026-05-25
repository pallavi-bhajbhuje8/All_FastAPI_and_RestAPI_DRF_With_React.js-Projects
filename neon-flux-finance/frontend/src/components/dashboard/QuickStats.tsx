import React from 'react';
import { Card } from '../common/Card';
import { motion } from 'framer-motion';

interface QuickStatsProps {
  monthlyIncome: number;
  monthlyExpense: number;
  monthlySavings: number;
}

export const QuickStats: React.FC<QuickStatsProps> = ({
  monthlyIncome,
  monthlyExpense,
  monthlySavings,
}) => {
  const stats = [
    { label: 'Monthly Income', value: monthlyIncome, color: 'neon-lime', icon: '📈' },
    { label: 'Monthly Expense', value: monthlyExpense, color: 'neon-magenta', icon: '📉' },
    { label: 'Monthly Savings', value: monthlySavings, color: 'neon-cyan', icon: '💰' },
  ];

  return (
    <>
      {stats.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <Card>
            <div className="flex items-center gap-4">
              <div className="text-4xl">{stat.icon}</div>
              <div className="flex-1">
                <p className="text-xs text-gray-400 mb-1 font-orbitron">{stat.label}</p>
                <p className={`text-2xl font-orbitron font-bold text-${stat.color}`}>
                  ${stat.value.toFixed(2)}
                </p>
              </div>
            </div>
          </Card>
        </motion.div>
      ))}
    </>
  );
};