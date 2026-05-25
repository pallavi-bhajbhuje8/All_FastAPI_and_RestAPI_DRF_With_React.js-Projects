import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Navbar } from '../components/common/Navbar';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { GoalCard } from '../components/goals/GoalCard';
import { GoalForm } from '../components/goals/GoalForm';
import { Goal } from '../types';
import api from '../services/api';
import { IoAdd } from 'react-icons/io5';

export const Goals: React.FC = () => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | undefined>();

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    try {
      const response = await api.get('/goals/');
      setGoals(response.data);
    } catch (error) {
      console.error('Failed to fetch goals', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this goal?')) {
      try {
        await api.delete(`/goals/${id}`);
        fetchGoals();
      } catch (error) {
        console.error('Failed to delete goal', error);
      }
    }
  };

  const handleEdit = (goal: Goal) => {
    setEditingGoal(goal);
    setIsModalOpen(true);
  };

  const handleSuccess = () => {
    setIsModalOpen(false);
    setEditingGoal(undefined);
    fetchGoals();
  };

  return (
    <div className="min-h-screen bg-cyber-darker grid-bg scanlines">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <motion.h1
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="font-orbitron text-4xl font-black text-neon-cyan neon-text"
          >
            SAVINGS GOALS
          </motion.h1>
          <Button
            variant="primary"
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2"
          >
            <IoAdd size={20} />
            Create Goal
          </Button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {goals.map((goal) => (
            <GoalCard key={goal.id} goal={goal} onEdit={handleEdit} onDelete={handleDelete} />
          ))}
        </div>

        {goals.length === 0 && (
          <div className="text-center py-20">
            <p className="text-gray-400 text-lg">No savings goals yet</p>
            <p className="text-gray-500 text-sm mt-2">Create your first goal to start saving</p>
          </div>
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingGoal(undefined);
        }}
        title={editingGoal ? 'Edit Goal' : 'Create Goal'}
      >
        <GoalForm
          goal={editingGoal}
          onSuccess={handleSuccess}
          onCancel={() => {
            setIsModalOpen(false);
            setEditingGoal(undefined);
          }}
        />
      </Modal>
    </div>
  );
};