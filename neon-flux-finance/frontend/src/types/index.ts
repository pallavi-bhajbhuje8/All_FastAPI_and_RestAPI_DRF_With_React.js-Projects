export interface User {
  id: number;
  email: string;
  username: string;
  created_at: string;
}

export interface Transaction {
  id: number;
  user_id: number;
  category_id?: number;
  amount: number;
  type: 'income' | 'expense';
  description?: string;
  notes?: string;
  date: string;
  created_at: string;
}

export interface Category {
  id: number;
  user_id: number;
  name: string;
  icon?: string;
  color?: string;
  is_default: boolean;
}

export interface Budget {
  id: number;
  user_id: number;
  category_id: number;
  amount: number;
  period: string;
  start_date: string;
  end_date: string;
  created_at: string;
}

export interface Goal {
  id: number;
  user_id: number;
  name: string;
  target_amount: number;
  current_amount: number;
  deadline?: string;
  created_at: string;
}

export interface AnalyticsSummary {
  total_balance: number;
  total_income: number;
  total_expense: number;
  monthly_income: number;
  monthly_expense: number;
  monthly_savings: number;
}