import api from './api';
import toast from 'react-hot-toast';

class AuthService {
  async register(userData) {
    try {
      const response = await api.post('/auth/register/', userData);
      toast.success('Registration successful! Please login.');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.email?.[0] || 
                     error.response?.data?.message || 
                     'Registration failed';
      toast.error(message);
      throw error;
    }
  }

  async login(credentials) {
    try {
      const response = await api.post('/auth/login/', credentials);
      
      if (response.data.access) {
        localStorage.setItem('accessToken', response.data.access);
        localStorage.setItem('refreshToken', response.data.refresh);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        toast.success(`Welcome back, ${response.data.user.first_name}!`);
      }
      
      return response.data;
    } catch (error) {
      const message = error.response?.data?.detail || 'Login failed';
      toast.error(message);
      throw error;
    }
  }

  logout() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    toast.success('Logged out successfully');
  }

  getCurrentUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  async register(userData) {
  try {
    console.log('Registering with data:', userData);
    const response = await api.post('/auth/register/', userData);
    toast.success('Registration successful! Please login.');
    return response.data;
  } catch (error) {
    console.error('Full error:', error);
    console.error('Response data:', error.response?.data);
    
    const errorMessage = error.response?.data?.errors 
      ? JSON.stringify(error.response.data.errors)
      : error.response?.data?.message || 'Registration failed';
    
    toast.error(errorMessage);
    throw error;
  }
}


  async updateProfile(data) {
    try {
      const response = await api.patch('/auth/profile/', data);
      localStorage.setItem('user', JSON.stringify(response.data));
      toast.success('Profile updated successfully!');
      return response.data;
    } catch (error) {
      toast.error('Failed to update profile');
      throw error;
    }
  }

  async changePassword(passwords) {
    try {
      const response = await api.post('/auth/change-password/', passwords);
      toast.success('Password changed successfully!');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to change password';
      toast.error(message);
      throw error;
    }
  }

  async uploadAvatar(file) {
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      
      const response = await api.patch('/auth/profile/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      localStorage.setItem('user', JSON.stringify(response.data));
      toast.success('Avatar updated successfully!');
      return response.data;
    } catch (error) {
      toast.error('Failed to upload avatar');
      throw error;
    }
  }
}

export default new AuthService();