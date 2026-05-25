import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { taskAPI } from '@api/tasks';
import toast from 'react-hot-toast';

export const fetchTasks = createAsyncThunk(
  'task/fetchAll',
  async (params, { rejectWithValue }) => {
    try {
      return await taskAPI.getAll(params);
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  }
);

export const fetchTask = createAsyncThunk(
  'task/fetchOne',
  async (id, { rejectWithValue }) => {
    try {
      return await taskAPI.getById(id);
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  }
);

export const createTask = createAsyncThunk(
  'task/create',
  async (data, { rejectWithValue }) => {
    try {
      const task = await taskAPI.create(data);
      toast.success('Task created! ✅');
      return task;
    } catch (error) {
      toast.error('Failed to create task');
      return rejectWithValue(error.response?.data);
    }
  }
);

export const updateTask = createAsyncThunk(
  'task/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const task = await taskAPI.update(id, data);
      toast.success('Task updated! ✅');
      return task;
    } catch (error) {
      toast.error('Failed to update task');
      return rejectWithValue(error.response?.data);
    }
  }
);

export const deleteTask = createAsyncThunk(
  'task/delete',
  async (id, { rejectWithValue }) => {
    try {
      await taskAPI.delete(id);
      toast.success('Task deleted');
      return id;
    } catch (error) {
      toast.error('Failed to delete task');
      return rejectWithValue(error.response?.data);
    }
  }
);

export const fetchBoards = createAsyncThunk(
  'task/fetchBoards',
  async (projectId, { rejectWithValue }) => {
    try {
      return await taskAPI.getBoards(projectId);
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  }
);

const taskSlice = createSlice({
  name: 'task',
  initialState: {
    tasks: [],
    boards: [],
    currentTask: null,
    loading: false,
    error: null,
  },
  reducers: {
    setCurrentTask: (state, action) => {
      state.currentTask = action.payload;
    },
    clearCurrentTask: (state) => {
      state.currentTask = null;
    },
    updateTaskInList: (state, action) => {
      const index = state.tasks.findIndex(t => t.id === action.payload.id);
      if (index !== -1) {
        state.tasks[index] = { ...state.tasks[index], ...action.payload };
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.loading = false;
        state.tasks = action.payload;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchTask.fulfilled, (state, action) => {
        state.currentTask = action.payload;
      })
      .addCase(createTask.fulfilled, (state, action) => {
        state.tasks.push(action.payload);
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        const index = state.tasks.findIndex(t => t.id === action.payload.id);
        if (index !== -1) {
          state.tasks[index] = action.payload;
        }
        if (state.currentTask?.id === action.payload.id) {
          state.currentTask = action.payload;
        }
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.tasks = state.tasks.filter(t => t.id !== action.payload);
        if (state.currentTask?.id === action.payload) {
          state.currentTask = null;
        }
      })
      .addCase(fetchBoards.fulfilled, (state, action) => {
        state.boards = action.payload;
      });
  },
});

export const { setCurrentTask, clearCurrentTask, updateTaskInList } = taskSlice.actions;
export default taskSlice.reducer;