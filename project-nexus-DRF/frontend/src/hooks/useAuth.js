import { useSelector } from 'react-redux';

export const useAuth = () => {
  const { user, isAuthenticated, loading } = useSelector((state) => state.auth);
  
  return {
    user,
    isAuthenticated,
    loading,
    isAdmin: user?.is_staff || false,
    isSuperuser: user?.is_superuser || false,
  };
};