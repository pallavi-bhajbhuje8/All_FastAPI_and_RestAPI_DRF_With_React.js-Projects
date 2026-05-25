import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  currentWorkspace: null,
  workspaces: [],
}

const workspaceSlice = createSlice({
  name: 'workspace',
  initialState,
  reducers: {
    setCurrentWorkspace: (state, action) => {
      state.currentWorkspace = action.payload
    },
    setWorkspaces: (state, action) => {
      state.workspaces = action.payload
    },
  },
})

export const { setCurrentWorkspace, setWorkspaces } = workspaceSlice.actions
export default workspaceSlice.reducer