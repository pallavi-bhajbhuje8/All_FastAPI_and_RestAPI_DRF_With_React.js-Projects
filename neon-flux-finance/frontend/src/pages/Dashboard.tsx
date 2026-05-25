import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Navbar } from '../components/common/Navbar';
import { BalanceCard } from '../components/dashboard/BalanceCard';
import { QuickStats } from '../components/dashboard/QuickStats';
import { RecentActivity } from '../components/dashboard/RecentActivity';
import { Transaction, AnalyticsSummary } from '../types';
import api from '../services/api';

export const Dashboard: React.FC = () => {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [summaryRes, transactionsRes] = await Promise.all([
        api.get('/analytics/summary'),
        api.get('/transactions/'),
      ]);
      setSummary(summaryRes.data);
      setTransactions(transactionsRes.data);
    } catch (error) {
      console.error('Failed to fetch dashboard data', error);
    }
  };

  if (!summary) {
    return (
      <div className="min-h-screen bg-cyber-darker grid-bg scanlines flex items-center justify-center">
        <div className="text-neon-cyan font-orbitron text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cyber-darker grid-bg scanlines">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-orbitron text-4xl font-black mb-8 neon-text text-neon-cyan"
        >
          DASHBOARD
        </motion.h1>

        <div className="grid md:grid-cols-3 gap-6 mb-6">
          <BalanceCard
            balance={summary.total_balance}
            income={summary.total_income}
            expense={summary.total_expense}
          />
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-6">
          <QuickStats
            monthlyIncome={summary.monthly_income}
            monthlyExpense={summary.monthly_expense}
            monthlySavings={summary.monthly_savings}
          />
        </div>

        <div className="grid gap-6">
          <RecentActivity transactions={transactions} />
        </div>
      </div>
    </div>
  );
};