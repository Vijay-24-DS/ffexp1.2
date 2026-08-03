import { createSlice } from '@reduxjs/toolkit';

const platformsSlice = createSlice({
  name: 'platforms',
  initialState: {
    theme: 'light',
    version: '1.2.1',
    maintenanceMode: false,
  },
  reducers: {
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
    },
    setMaintenanceMode: (state, action) => {
      state.maintenanceMode = action.payload;
    }
  },
});

export const { toggleTheme, setMaintenanceMode } = platformsSlice.actions;

export const selectPlatformTheme = (state) => state.platforms.theme;

export default platformsSlice.reducer;
