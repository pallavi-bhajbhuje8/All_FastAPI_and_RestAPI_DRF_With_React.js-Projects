import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface BarChartComponentProps {
  data: Array<{ month: string; income: number; expense: number }>;
}

export const BarChartComponent: React.FC<BarChartComponentProps> = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(0, 245, 255, 0.1)" />
        <XAxis dataKey="month" stroke="#888" />
        <YAxis stroke="#888" />
        <Tooltip
          contentStyle={{
            backgroundColor: 'rgba(26, 31, 58, 0.9)',
            border: '1px solid rgba(0, 245, 255, 0.3)',
            borderRadius: '8px',
            color: '#ffffff',
          }}
        />
        <Legend />
        <Bar dataKey="income" fill="#CCFF00" />
        <Bar dataKey="expense" fill="#FF10F0" />
      </BarChart>
    </ResponsiveContainer>
  );
};