import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Navbar } from '../components/common/Navbar';
import { Card } from '../components/common/Card';
import { PieChartComponent } from '../components/analytics/PieChart';
import { BarChartComponent } from '../components/analytics/BarChart';
import api from '../services/api';

export const Analytics: React.FC = () => {
  const [categoryData, setCategoryData] = useState<any[]>([]);
  const [monthlyData, setMonthlyData] = useState<any[]>([]);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const [categoryRes, monthlyRes] = await Promise.all([
        api.get('/analytics/category-breakdown'),
        api.get('/analytics/monthly-trend'),
      ]);

      setCategoryData(
        categoryRes.data.map((item: any) => ({
          name: item.category,
          value: item.amount,
          color: item.color || '#00F5FF',
        }))
      );

      setMonthlyData(monthlyRes.data);
    } catch (error) {
      console.error('Failed to fetch analytics', error);
    }
  };

  return (
    <div className="min-h-screen bg-cyber-darker grid-bg scanlines">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <motion.h1
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="font-orbitron text-4xl font-black text-neon-cyan neon-text mb-8"
        >
          ANALYTICS
        </motion.h1>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <h2 className="font-orbitron text-xl font-bold text-neon-magenta mb-4">
              Category Breakdown
            </h2>
            {categoryData.length > 0 ? (
              <PieChartComponent data={categoryData} />
            ) : (
              <p className="text-center text-gray-400 py-8">No data available</p>
            )}
          </Card>

          <Card>
            <h2 className="font-orbitron text-xl font-bold text-neon-magenta mb-4">
              Monthly Trends
            </h2>
            {monthlyData.length > 0 ? (
              <BarChartComponent data={monthlyData} />
            ) : (
              <p className="text-center text-gray-400 py-8">No data available</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};