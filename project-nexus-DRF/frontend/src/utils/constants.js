export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
export const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws';

export const TASK_PRIORITIES = [
  { value: 'lowest', label: 'Lowest', color: '#94a3b8' },
  { value: 'low', label: 'Low', color: '#06b6d4' },
  { value: 'medium', label: 'Medium', color: '#f59e0b' },
  { value: 'high', label: 'High', color: '#f97316' },
  { value: 'highest', label: 'Highest', color: '#ef4444' },
];

export const TASK_TYPES = [
  { value: 'task', label: 'Task', icon: 'CheckSquare' },
  { value: 'bug', label: 'Bug', icon: 'Bug' },
  { value: 'feature', label: 'Feature', icon: 'Sparkles' },
  { value: 'improvement', label: 'Improvement', icon: 'TrendingUp' },
];

export const PROJECT_STATUSES = [
  { value: 'planning', label: 'Planning', color: '#94a3b8' },
  { value: 'active', label: 'Active', color: '#10b981' },
  { value: 'on_hold', label: 'On Hold', color: '#f59e0b' },
  { value: 'completed', label: 'Completed', color: '#06b6d4' },
  { value: 'archived', label: 'Archived', color: '#64748b' },
];

export const WORKSPACE_PLANS = [
  { value: 'free', label: 'Free', price: 0 },
  { value: 'pro', label: 'Pro', price: 9.99 },
  { value: 'business', label: 'Business', price: 29.99 },
  { value: 'enterprise', label: 'Enterprise', price: 99.99 },
];

export const USER_ROLES = [
  { value: 'owner', label: 'Owner' },
  { value: 'admin', label: 'Admin' },
  { value: 'member', label: 'Member' },
  { value: 'guest', label: 'Guest' },
];

export const NOTIFICATION_TYPES = {
  TASK_ASSIGNED: 'task_assigned',
  TASK_UPDATED: 'task_updated',
  COMMENT_ADDED: 'comment_added',
  MENTION: 'mention',
  INVITE: 'invite',
  SYSTEM: 'system',
};