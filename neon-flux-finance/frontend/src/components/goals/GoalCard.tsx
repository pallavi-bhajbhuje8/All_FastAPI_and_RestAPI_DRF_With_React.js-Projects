import React from 'react';
import { Card } from '../common/Card';
import { Goal } from '../../types';
import { motion } from 'framer-motion';
import { format } from 'date-fns';

interface GoalCardProps {
  goal: Goal;
  onEdit: (goal: Goal) => void;
  onDelete: (id: number) => void;
}

export const GoalCard: React.FC<GoalCardProps> = ({ goal, onEdit, onDelete }) => {
  const percentage = (goal.current_amount / goal.target_amount) * 100;
  const isCompleted = percentage >= 100;

  return (
    <Card hover>
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="font-orbitron font-bold text-lg text-white mb-1">{goal.name}</h3>
          {goal.deadline && (
            <p className="text-sm text-gray-400">
              Deadline: {format(new Date(goal.deadline), 'MMM dd, yyyy')}
            </p>
          )}
        </div>
        {isCompleted && <div className="text-2xl">🎉</div>}
      </div>

      <div className="relative h-6 bg-cyber-gray rounded-full overflow-hidden mb-3">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(percentage, 100)}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className="h-full bg-gradient-to-r from-neon-lime to-neon-cyan rounded-full"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-orbitron font-bold text-white drop-shadow-lg">
            {percentage.toFixed(0)}%
          </span>
        </div>
      </div>

      <div className="flex justify-between text-sm mb-4">
        <span className="text-gray-400">
          Current: <span className="text-neon-lime">${goal.current_amount.toFixed(2)}</span>
        </span>
        <span className="text-gray-400">
          Target: <span className="text-neon-cyan">${goal.target_amount.toFixed(2)}</span>
        </span>
      </div>

      <div className="flex gap-2">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onEdit(goal)}
          className="flex-1 btn-neon border-neon-cyan text-neon-cyan text-sm py-2"
        >
          Update
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onDelete(goal.id)}
          className="flex-1 btn-neon border-red-500 text-red-500 text-sm py-2"
        >
          Delete
        </motion.button>
      </div>
    </Card>
  );
};