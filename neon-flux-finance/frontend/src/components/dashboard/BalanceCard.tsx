import React from 'react';
import { Card } from '../common/Card';
import { motion } from 'framer-motion';

interface BalanceCardProps {
  balance: number;
  income: number;
  expense: number;
}

export const BalanceCard: React.FC<BalanceCardProps> = ({ balance, income, expense }) => {
  return (
    <Card className="col-span-full bg-gradient-to-br from-neon-cyan/10 to-neon-magenta/10">
      <div className="text-center">
        <p className="text-sm text-gray-400 mb-2 font-orbitron">TOTAL BALANCE</p>
        <motion.h2
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="text-6xl font-orbitron font-black text-neon-cyan neon-text mb-8"
        >
          ${balance.toFixed(2)}
        </motion.h2>
        <div className="grid grid-cols-2 gap-8">
          <div>
            <p className="text-xs text-gray-400 mb-1">INCOME</p>
            <p className="text-2xl font-orbitron font-bold text-neon-lime">
              +${income.toFixed(2)}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-1">EXPENSES</p>
            <p className="text-2xl font-orbitron font-bold text-neon-magenta">
              -${expense.toFixed(2)}
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
};