import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { Plus, Search, MoreVertical, Users, FolderOpen, Calendar } from 'lucide-react';
import { fetchWorkspaces } from '@store/workspaceSlice';
import Button from '@components/common/Button';
import Input from '@components/common/Input';
import Badge from '@components/common/Badge';
import { formatRelativeTime } from '@utils/helpers';

const WorkspaceList = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { workspaces, loading } = useSelector((state) => state.workspace);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    dispatch(fetchWorkspaces());
  }, [dispatch]);

  const filteredWorkspaces = workspaces.filter((workspace) =>
    workspace.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-dark-700 border-t-primary-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-dark-400">Loading workspaces...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-4xl font-display text-gradient from-primary-400 to-pink-400">
            Workspaces
          </h1>
          <p className="text-dark-400 font-mono text-sm mt-2">
            Manage your collaborative workspaces
          </p>
        </div>
        <Button icon={Plus} onClick={() => navigate('/workspaces/new')}>
          New Workspace
        </Button>
      </motion.div>

      {/* Search */}
      <Input
        icon={Search}
        placeholder="Search workspaces..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      />

      {/* Workspaces Grid */}
      {filteredWorkspaces.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredWorkspaces.map((workspace, index) => (
            <motion.div
              key={workspace.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.02, y: -4 }}
              className="card-glow group cursor-pointer"
              onClick={() => navigate(`/workspaces/${workspace.id}`)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-primary-600 to-pink-600 shadow-lg group-hover:shadow-xl transition-shadow">
                  <FolderOpen className="w-6 h-6 text-white" />
                </div>
                <button className="p-2 hover:bg-dark-800 rounded-lg transition-colors">
                  <MoreVertical className="w-5 h-5 text-dark-400" />
                </button>
              </div>

              <h3 className="text-xl font-display text-dark-100 mb-2">
                {workspace.name}
              </h3>

              {workspace.description && (
                <p className="text-dark-400 text-sm mb-4 line-clamp-2">
                  {workspace.description}
                </p>
              )}

              <div className="flex items-center gap-2 mb-4">
                <Users className="w-4 h-4 text-dark-400" />
                <span className="text-sm text-dark-400">
                  {workspace.member_count || 0} members
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs text-dark-500">
                <Calendar className="w-4 h-4" />
                <span>
                  Created {formatRelativeTime(workspace.created_at)}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="card-glow text-center py-12"
        >
          <FolderOpen className="w-12 h-12 text-dark-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-dark-200 mb-2">
            No workspaces found
          </h3>
          <p className="text-dark-400 mb-6">
            {searchQuery
              ? 'Try adjusting your search'
              : 'Create your first workspace to get started'}
          </p>
          {!searchQuery && (
            <Button icon={Plus} onClick={() => navigate('/workspaces/new')}>
              Create Workspace
            </Button>
          )}
        </motion.div>
      )}
    </div>
  );
};

export default WorkspaceList;
