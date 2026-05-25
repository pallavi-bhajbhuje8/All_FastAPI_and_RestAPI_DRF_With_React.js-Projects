import React, { useState } from 'react';
import { Input } from '../common/Input';
import { Button } from '../common/Button';
import { Goal } from '../../types';
import api from '../../services/api';

interface GoalFormProps {
  goal?: Goal;
  onSuccess: () => void;
  onCancel: () => void;
}

export const GoalForm: React.FC<GoalFormProps> = ({ goal, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    name: goal?.name || '',
    target_amount: goal?.target_amount || 0,
    current_amount: goal?.current_amount || 0,
    deadline: goal?.deadline
      ? new Date(goal.deadline).toISOString().split('T')[0]
      : '',
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const payload = {
        ...formData,
        target_amount: parseFloat(formData.target_amount.toString()),
        current_amount: parseFloat(formData.current_amount.toString()),
        deadline: formData.deadline || null,
      };

      if (goal) {
        await api.put(`/goals/${goal.id}`, payload);
      } else {
        await api.post('/goals/', payload);
      }
      onSuccess();
    } catch (error) {
      console.error('Failed to save goal', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        type="text"
        label="Goal Name"
        placeholder="e.g., Emergency Fund"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        required
      />

      <Input
        type="number"
        label="Target Amount"
        placeholder="0.00"
        step="0.01"
        value={formData.target_amount}
        onChange={(e) =>
          setFormData({ ...formData, target_amount: parseFloat(e.target.value) || 0 })
        }
        required
      />

      <Input
        type="number"
        label="Current Amount"
        placeholder="0.00"
        step="0.01"
        value={formData.current_amount}
        onChange={(e) =>
          setFormData({ ...formData, current_amount: parseFloat(e.target.value) || 0 })
        }
      />

      <Input
        type="date"
        label="Deadline (Optional)"
        value={formData.deadline}
        onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
      />

      <div className="flex gap-3">
        <Button type="submit" variant="primary" isLoading={isLoading} className="flex-1">
          {goal ? 'Update' : 'Create'} Goal
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
      </div>
    </form>
  );
};