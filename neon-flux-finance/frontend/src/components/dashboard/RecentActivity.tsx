import React from 'react';
import { Card } from '../common/Card';
import { Transaction } from '../../types';
import { format } from 'date-fns';
import { motion } from 'framer-motion';

interface RecentActivityProps {
  transactions: Transaction[];
}

export const RecentActivity: React.FC<RecentActivityProps> = ({ transactions }) => {
  return (
    <Card className="col-span-full">
      <h3 className="font-orbitron text-xl font-bold text-neon-cyan mb-4">
        RECENT TRANSACTIONS
      </h3>
      <div className="space-y-3">
        {transactions.slice(0, 5).map((transaction, index) => (
          <motion.div
            key={transaction.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="flex items-center justify-between p-3 glass-hover rounded-lg"
          >
            <div className="flex-1">
              <p className="font-medium text-white">
                {transaction.description || 'No description'}
              </p>
              <p className="text-xs text-gray-400">
                {format(new Date(transaction.date), 'MMM dd, yyyy')}
              </p>
            </div>
            <div
              className={`font-orbitron font-bold ${
                transaction.type === 'income' ? 'text-neon-lime' : 'text-neon-magenta'
              }`}
            >
              {transaction.type === 'income' ? '+' : '-'}${transaction.amount.toFixed(2)}
            </div>
          </motion.div>
        ))}
      </div>
    </Card>
  );
};