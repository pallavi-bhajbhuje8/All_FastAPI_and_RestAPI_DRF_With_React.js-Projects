import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { projectAPI } from '@api/projects';
import toast from 'react-hot-toast';

export const fetchProjects = createAsyncThunk(
  'project/fetchAll',
  async (workspaceId, { rejectWithValue }) => {
    try {
      return await projectAPI.getAll(workspaceId);
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  }
);

export const fetchProject = createAsyncThunk(
  'project/fetchOne',
  async (id, { rejectWithValue }) => {
    try {
      return await projectAPI.getById(id);
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  }
);

export const createProject = createAsyncThunk(
  'project/create',
  async (data, { rejectWithValue }) => {
    try {
      const project = await projectAPI.create(data);
      toast.success('Project created! 🚀');
      return project;
    } catch (error) {
      toast.error('Failed to create project');
      return rejectWithValue(error.response?.data);
    }
  }
);

export const updateProject = createAsyncThunk(
  'project/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const project = await projectAPI.update(id, data);
      toast.success('Project updated! ✅');
      return project;
    } catch (error) {
      toast.error('Failed to update project');
      return rejectWithValue(error.response?.data);
    }
  }
);

export const deleteProject = createAsyncThunk(
  'project/delete',
  async (id, { rejectWithValue }) => {
    try {
      await projectAPI.delete(id);
      toast.success('Project deleted');
      return id;
    } catch (error) {
      toast.error('Failed to delete project');
      return rejectWithValue(error.response?.data);
    }
  }
);

const projectSlice = createSlice({
  name: 'project',
  initialState: {
    projects: [],
    currentProject: null,
    loading: false,
    error: null,
  },
  reducers: {
    setCurrentProject: (state, action) => {
      state.currentProject = action.payload;
    },
    clearCurrentProject: (state) => {
      state.currentProject = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjects.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.loading = false;
        state.projects = action.payload;
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchProject.fulfilled, (state, action) => {
        state.currentProject = action.payload;
      })
      .addCase(createProject.fulfilled, (state, action) => {
        state.projects.push(action.payload);
      })
      .addCase(updateProject.fulfilled, (state, action) => {
        const index = state.projects.findIndex(p => p.id === action.payload.id);
        if (index !== -1) {
          state.projects[index] = action.payload;
        }
        if (state.currentProject?.id === action.payload.id) {
          state.currentProject = action.payload;
        }
      })
      .addCase(deleteProject.fulfilled, (state, action) => {
        state.projects = state.projects.filter(p => p.id !== action.payload);
        if (state.currentProject?.id === action.payload) {
          state.currentProject = null;
        }
      });
  },
});

export const { setCurrentProject, clearCurrentProject } = projectSlice.actions;
export default projectSlice.reducer;