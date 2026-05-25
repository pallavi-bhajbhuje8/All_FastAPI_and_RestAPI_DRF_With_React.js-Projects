import React from 'react';
import { motion } from 'framer-motion';

interface BudgetProgressProps {
  spent: number;
  total: number;
  percentage: number;
  isOverBudget: boolean;
}

export const BudgetProgress: React.FC<BudgetProgressProps> = ({
  percentage,
  isOverBudget,
}) => {
  const cappedPercentage = Math.min(percentage, 100);

  return (
    <div className="relative h-4 bg-cyber-gray rounded-full overflow-hidden">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${cappedPercentage}%` }}
        transition={{ duration: 1, ease: 'easeOut' }}
        className={`h-full rounded-full ${
          isOverBudget
            ? 'bg-gradient-to-r from-red-500 to-red-600'
            : percentage > 80
            ? 'bg-gradient-to-r from-yellow-500 to-orange-500'
            : 'bg-gradient-to-r from-neon-cyan to-neon-magenta'
        }`}
      />
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xs font-orbitron font-bold text-white drop-shadow-lg">
          {percentage.toFixed(0)}%
        </span>
      </div>
    </div>
  );
};