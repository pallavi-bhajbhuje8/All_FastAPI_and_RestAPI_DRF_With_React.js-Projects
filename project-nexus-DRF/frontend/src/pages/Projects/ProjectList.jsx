import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { Plus, Search, MoreVertical, Users, Briefcase, Calendar, TrendingUp } from 'lucide-react';
import { fetchProjects } from '@store/projectSlice';
import Button from '@components/common/Button';
import Input from '@components/common/Input';
import Badge from '@components/common/Badge';
import { formatRelativeTime } from '@utils/helpers';

const ProjectList = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { projects, loading } = useSelector((state) => state.project);
  const { currentWorkspace } = useSelector((state) => state.workspace);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (currentWorkspace) {
      dispatch(fetchProjects(currentWorkspace.id));
    }
  }, [currentWorkspace, dispatch]);

  const filteredProjects = projects.filter((project) =>
    project.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-dark-700 border-t-primary-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-dark-400">Loading projects...</p>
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
            Projects
          </h1>
          <p className="text-dark-400 font-mono text-sm mt-2">
            Organize and track your project work
          </p>
        </div>
        <Button icon={Plus} onClick={() => navigate('/projects/new')}>
          New Project
        </Button>
      </motion.div>

      {/* Search */}
      <Input
        icon={Search}
        placeholder="Search projects..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      />

      {/* Projects Grid */}
      {filteredProjects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.02, y: -4 }}
              className="card-glow group cursor-pointer"
              onClick={() => navigate(`/projects/${project.id}`)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-600 shadow-lg group-hover:shadow-xl transition-shadow">
                  <Briefcase className="w-6 h-6 text-white" />
                </div>
                <button className="p-2 hover:bg-dark-800 rounded-lg transition-colors">
                  <MoreVertical className="w-5 h-5 text-dark-400" />
                </button>
              </div>

              <h3 className="text-xl font-display text-dark-100 mb-2">
                {project.name}
              </h3>

              {project.description && (
                <p className="text-dark-400 text-sm mb-4 line-clamp-2">
                  {project.description}
                </p>
              )}

              <div className="space-y-3 mb-4">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-dark-400" />
                  <span className="text-sm text-dark-400">
                    {project.member_count || 0} members
                  </span>
                </div>

                {project.status && (
                  <div className="flex items-center gap-2">
                    <Badge variant={getStatusVariant(project.status)}>
                      {project.status}
                    </Badge>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs text-dark-500">
                <Calendar className="w-4 h-4" />
                <span>
                  Created {formatRelativeTime(project.created_at)}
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
          <Briefcase className="w-12 h-12 text-dark-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-dark-200 mb-2">
            No projects found
          </h3>
          <p className="text-dark-400 mb-6">
            {searchQuery
              ? 'Try adjusting your search'
              : 'Create your first project to get started'}
          </p>
          {!searchQuery && (
            <Button icon={Plus} onClick={() => navigate('/projects/new')}>
              Create Project
            </Button>
          )}
        </motion.div>
      )}
    </div>
  );
};

const getStatusVariant = (status) => {
  const variants = {
    'active': 'success',
    'planning': 'warning',
    'completed': 'default',
    'archived': 'secondary',
  };
  return variants[status?.toLowerCase()] || 'default';
};

export default ProjectList;
