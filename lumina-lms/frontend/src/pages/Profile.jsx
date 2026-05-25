import React, { useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { FiCamera, FiSave, FiUser, FiMail, FiPhone, FiCalendar, FiLock } from 'react-icons/fi';
import { updateUser } from '@/store/slices/authSlice';
import authService from '@/services/auth.service';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const fileInputRef = useRef(null);

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      first_name: user?.first_name || '',
      last_name: user?.last_name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      bio: user?.bio || '',
    }
  });

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB');
      return;
    }

    try {
      const updatedUser = await authService.uploadAvatar(file);
      dispatch(updateUser(updatedUser));
    } catch (error) {
      console.error('Avatar upload error:', error);
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const updatedUser = await authService.updateProfile(data);
      dispatch(updateUser(updatedUser));
    } catch (error) {
      console.error('Profile update error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (data) => {
    try {
      await authService.changePassword(data);
    } catch (error) {
      console.error('Password change error:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-12 px-4">
      <div className="container mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-glass p-8"
        >
          {/* Profile Header */}
          <div className="flex items-center space-x-6 mb-8 pb-8 border-b border-gray-200 dark:border-gray-700">
            <div className="relative group">
              <div className="w-32 h-32 rounded-full overflow-hidden bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-4xl font-bold">
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.first_name} className="w-full h-full object-cover" />
                ) : (
                  <span>{user?.first_name?.charAt(0)}{user?.last_name?.charAt(0)}</span>
                )}
              </div>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 p-3 bg-blue-600 rounded-full text-white shadow-lg hover:bg-blue-700 transition-colors"
              >
                <FiCamera />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarUpload}
              />
            </div>

            <div className="flex-1">
              <h1 className="text-3xl font-display font-bold mb-2">
                {user?.first_name} {user?.last_name}
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mb-2">@{user?.username}</p>
              <div className="flex items-center space-x-4">
                <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full text-sm font-semibold capitalize">
                  {user?.role}
                </span>
                <span className="text-sm text-gray-500">
                  Level {user?.level} • {user?.xp_points} XP
                </span>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex space-x-4 mb-8 border-b border-gray-200 dark:border-gray-700">
            {['profile', 'security'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-3 px-4 font-semibold capitalize transition-colors ${
                  activeTab === tab
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <motion.form
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold mb-2">First Name</label>
                  <div className="relative">
                    <FiUser className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      {...register('first_name')}
                      className="input-field pl-12"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">Last Name</label>
                  <div className="relative">
                    <FiUser className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      {...register('last_name')}
                      className="input-field pl-12"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">Email</label>
                  <div className="relative">
                    <FiMail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      {...register('email')}
                      type="email"
                      className="input-field pl-12"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">Phone</label>
                  <div className="relative">
                    <FiPhone className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      {...register('phone')}
                      className="input-field pl-12"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Bio</label>
                <textarea
                  {...register('bio')}
                  rows={4}
                  className="input-field resize-none"
                  placeholder="Tell us about yourself..."
                />
              </div>

              <div className="flex justify-end">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={loading}
                  className="btn-primary flex items-center space-x-2"
                >
                  <FiSave />
                  <span>{loading ? 'Saving...' : 'Save Changes'}</span>
                </motion.button>
              </div>
            </motion.form>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <PasswordChangeForm onSubmit={handlePasswordChange} />
          )}
        </motion.div>
      </div>
    </div>
  );
};

const PasswordChangeForm = ({ onSubmit }) => {
  const { register, handleSubmit, formState: { errors }, reset } = useForm();

  const handlePasswordSubmit = async (data) => {
    await onSubmit(data);
    reset();
  };

  return (
    <motion.form
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onSubmit={handleSubmit(handlePasswordSubmit)}
      className="space-y-6 max-w-md"
    >
      <div>
        <label className="block text-sm font-semibold mb-2">Current Password</label>
        <div className="relative">
          <FiLock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            {...register('old_password', { required: true })}
            type="password"
            className="input-field pl-12"
            placeholder="••••••••"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold mb-2">New Password</label>
        <div className="relative">
          <FiLock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            {...register('new_password', { required: true, minLength: 8 })}
            type="password"
            className="input-field pl-12"
            placeholder="••••••••"
          />
        </div>
      </div>

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        type="submit"
        className="btn-primary"
      >
        Update Password
      </motion.button>
    </motion.form>
  );
};

export default Profile;