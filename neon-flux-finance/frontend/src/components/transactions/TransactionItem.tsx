import React from 'react';
import { Transaction } from '../../types';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { IoTrash, IoPencil } from 'react-icons/io5';

interface TransactionItemProps {
  transaction: Transaction;
  onEdit: (transaction: Transaction) => void;
  onDelete: (id: number) => void;
}

export const TransactionItem: React.FC<TransactionItemProps> = ({
  transaction,
  onEdit,
  onDelete,
}) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="glass-hover rounded-lg p-4 flex items-center justify-between"
    >
      <div className="flex-1">
        <h4 className="font-medium text-white mb-1">
          {transaction.description || 'No description'}
        </h4>
        <p className="text-sm text-gray-400">
          {format(new Date(transaction.date), 'MMM dd, yyyy')}
        </p>
        {transaction.notes && (
          <p className="text-xs text-gray-500 mt-1">{transaction.notes}</p>
        )}
      </div>
      <div className="flex items-center gap-4">
        <div
          className={`text-xl font-orbitron font-bold ${
            transaction.type === 'income' ? 'text-neon-lime' : 'text-neon-magenta'
          }`}
        >
          {transaction.type === 'income' ? '+' : '-'}${transaction.amount.toFixed(2)}
        </div>
        <div className="flex gap-2">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onEdit(transaction)}
            className="p-2 text-neon-cyan hover:bg-neon-cyan/10 rounded-lg transition-colors"
          >
            <IoPencil size={18} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onDelete(transaction.id)}
            className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
          >
            <IoTrash size={18} />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};