import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  courses: [],
  currentCourse: null,
  featuredCourses: [],
  categories: [],
  loading: false,
  error: null,
  filters: {
    category: '',
    level: '',
    search: '',
  },
};

const courseSlice = createSlice({
  name: 'courses',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setCourses: (state, action) => {
      state.courses = action.payload;
      state.loading = false;
    },
    setFeaturedCourses: (state, action) => {
      state.featuredCourses = action.payload;
    },
    setCurrentCourse: (state, action) => {
      state.currentCourse = action.payload;
      state.loading = false;
    },
    setCategories: (state, action) => {
      state.categories = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = initialState.filters;
    },
  },
});

export const { 
  setLoading, 
  setCourses, 
  setFeaturedCourses,
  setCurrentCourse, 
  setCategories,
  setError,
  setFilters,
  clearFilters
} = courseSlice.actions;

export default courseSlice.reducer;