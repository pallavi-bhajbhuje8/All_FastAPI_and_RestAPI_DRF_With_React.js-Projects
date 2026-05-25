import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { workspaceAPI } from '@api/workspaces';
import toast from 'react-hot-toast';

export const fetchWorkspaces = createAsyncThunk(
  'workspace/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await workspaceAPI.getAll();
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  }
);

export const fetchWorkspace = createAsyncThunk(
  'workspace/fetchOne',
  async (id, { rejectWithValue }) => {
    try {
      return await workspaceAPI.getById(id);
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  }
);

export const createWorkspace = createAsyncThunk(
  'workspace/create',
  async (data, { rejectWithValue }) => {
    try {
      const workspace = await workspaceAPI.create(data);
      toast.success('Workspace created! 🎉');
      return workspace;
    } catch (error) {
      toast.error('Failed to create workspace');
      return rejectWithValue(error.response?.data);
    }
  }
);

export const updateWorkspace = createAsyncThunk(
  'workspace/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const workspace = await workspaceAPI.update(id, data);
      toast.success('Workspace updated! ✅');
      return workspace;
    } catch (error) {
      toast.error('Failed to update workspace');
      return rejectWithValue(error.response?.data);
    }
  }
);

export const deleteWorkspace = createAsyncThunk(
  'workspace/delete',
  async (id, { rejectWithValue }) => {
    try {
      await workspaceAPI.delete(id);
      toast.success('Workspace deleted');
      return id;
    } catch (error) {
      toast.error('Failed to delete workspace');
      return rejectWithValue(error.response?.data);
    }
  }
);

const workspaceSlice = createSlice({
  name: 'workspace',
  initialState: {
    workspaces: [],
    currentWorkspace: null,
    loading: false,
    error: null,
  },
  reducers: {
    setCurrentWorkspace: (state, action) => {
      state.currentWorkspace = action.payload;
    },
    clearCurrentWorkspace: (state) => {
      state.currentWorkspace = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all
      .addCase(fetchWorkspaces.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchWorkspaces.fulfilled, (state, action) => {
        state.loading = false;
        state.workspaces = action.payload;
      })
      .addCase(fetchWorkspaces.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch one
      .addCase(fetchWorkspace.fulfilled, (state, action) => {
        state.currentWorkspace = action.payload;
      })
      // Create
      .addCase(createWorkspace.fulfilled, (state, action) => {
        state.workspaces.push(action.payload);
      })
      // Update
      .addCase(updateWorkspace.fulfilled, (state, action) => {
        const index = state.workspaces.findIndex(w => w.id === action.payload.id);
        if (index !== -1) {
          state.workspaces[index] = action.payload;
        }
        if (state.currentWorkspace?.id === action.payload.id) {
          state.currentWorkspace = action.payload;
        }
      })
      // Delete
      .addCase(deleteWorkspace.fulfilled, (state, action) => {
        state.workspaces = state.workspaces.filter(w => w.id !== action.payload);
        if (state.currentWorkspace?.id === action.payload) {
          state.currentWorkspace = null;
        }
      });
  },
});

export const { setCurrentWorkspace, clearCurrentWorkspace } = workspaceSlice.actions;
export default workspaceSlice.reducer;