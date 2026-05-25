import React from 'react';
import { Card } from '../common/Card';
import { Budget, Category } from '../../types';
import { BudgetProgress } from './BudgetProgress';
import { motion } from 'framer-motion';

interface BudgetCardProps {
  budget: Budget;
  category?: Category;
  spent: number;
  onEdit: (budget: Budget) => void;
  onDelete: (id: number) => void;
}

export const BudgetCard: React.FC<BudgetCardProps> = ({
  budget,
  category,
  spent,
  onEdit,
  onDelete,
}) => {
  const percentage = (spent / budget.amount) * 100;
  const isOverBudget = percentage > 100;

  return (
    <Card hover>
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-orbitron font-bold text-lg text-white">
            {category?.icon} {category?.name || 'Unknown'}
          </h3>
          <p className="text-sm text-gray-400 capitalize">{budget.period}</p>
        </div>
        <div className="flex gap-2">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onEdit(budget)}
            className="text-neon-cyan hover:text-neon-magenta transition-colors text-sm"
          >
            Edit
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onDelete(budget.id)}
            className="text-red-500 hover:text-red-400 transition-colors text-sm"
          >
            Delete
          </motion.button>
        </div>
      </div>

      <BudgetProgress
        spent={spent}
        total={budget.amount}
        percentage={percentage}
        isOverBudget={isOverBudget}
      />

      <div className="mt-4 flex justify-between text-sm">
        <span className="text-gray-400">
          Spent: <span className={isOverBudget ? 'text-red-500' : 'text-neon-magenta'}>
            ${spent.toFixed(2)}
          </span>
        </span>
        <span className="text-gray-400">
          Budget: <span className="text-neon-cyan">${budget.amount.toFixed(2)}</span>
        </span>
      </div>

      {isOverBudget && (
        <div className="mt-3 p-2 bg-red-500/10 border border-red-500 rounded-lg text-red-500 text-xs">
          ⚠️ Over budget by ${(spent - budget.amount).toFixed(2)}
        </div>
      )}
    </Card>
  );
};