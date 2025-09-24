import { configureStore } from '@reduxjs/toolkit';

// Import reducers
// Example: import userReducer from './slices/userSlice';

// Configure the Redux store
export const store = configureStore({
  reducer: {
    // Add reducers here as needed
    // Example: user: userReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

// Infer the `RootState` and `AppDispatch` types from the store
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;