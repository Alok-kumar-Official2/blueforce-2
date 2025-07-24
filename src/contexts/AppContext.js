// App Context for global application state
import { createContext, useContext, useEffect, useReducer } from 'react';
import { STORAGE_KEYS } from '../utils/constants';
import { getItem, setItem } from '../utils/secureStore';

// Initial state
const initialState = {
  user: null,
  preferences: {
    theme: 'light',
    notifications: true,
    language: 'en',
  },
  searchHistory: [],
  favorites: [],
  loading: false,
  error: null,
};

// Action types
const ActionTypes = {
  SET_USER: 'SET_USER',
  SET_PREFERENCES: 'SET_PREFERENCES',
  SET_SEARCH_HISTORY: 'SET_SEARCH_HISTORY',
  ADD_TO_SEARCH_HISTORY: 'ADD_TO_SEARCH_HISTORY',
  CLEAR_SEARCH_HISTORY: 'CLEAR_SEARCH_HISTORY',
  ADD_TO_FAVORITES: 'ADD_TO_FAVORITES',
  REMOVE_FROM_FAVORITES: 'REMOVE_FROM_FAVORITES',
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
  RESET_STATE: 'RESET_STATE',
};

// Reducer
const appReducer = (state, action) => {
  switch (action.type) {
    case ActionTypes.SET_USER:
      return { ...state, user: action.payload };
    
    case ActionTypes.SET_PREFERENCES:
      return { ...state, preferences: { ...state.preferences, ...action.payload } };
    
    case ActionTypes.SET_SEARCH_HISTORY:
      return { ...state, searchHistory: action.payload };
    
    case ActionTypes.ADD_TO_SEARCH_HISTORY:
      const newHistory = [action.payload, ...state.searchHistory.filter(item => item !== action.payload)].slice(0, 10);
      return { ...state, searchHistory: newHistory };
    
    case ActionTypes.CLEAR_SEARCH_HISTORY:
      return { ...state, searchHistory: [] };
    
    case ActionTypes.ADD_TO_FAVORITES:
      return { ...state, favorites: [...state.favorites, action.payload] };
    
    case ActionTypes.REMOVE_FROM_FAVORITES:
      return { ...state, favorites: state.favorites.filter(item => item.id !== action.payload.id) };
    
    case ActionTypes.SET_LOADING:
      return { ...state, loading: action.payload };
    
    case ActionTypes.SET_ERROR:
      return { ...state, error: action.payload };
    
    case ActionTypes.CLEAR_ERROR:
      return { ...state, error: null };
    
    case ActionTypes.RESET_STATE:
      return initialState;
    
    default:
      return state;
  }
};

// Create context
const AppContext = createContext();

// Provider component
export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load persisted data on mount
  useEffect(() => {
    loadPersistedData();
  }, []);

  // Persist data when state changes
  useEffect(() => {
    persistData();
  }, [state.preferences, state.searchHistory, state.favorites]);

  const loadPersistedData = async () => {
    try {
      const [preferences, searchHistory, favorites] = await Promise.all([
        getItem(STORAGE_KEYS.USER_PREFERENCES),
        getItem(STORAGE_KEYS.SEARCH_HISTORY),
        getItem('favorites'),
      ]);

      if (preferences) {
        dispatch({ type: ActionTypes.SET_PREFERENCES, payload: preferences });
      }
      if (searchHistory) {
        dispatch({ type: ActionTypes.SET_SEARCH_HISTORY, payload: searchHistory });
      }
      if (favorites) {
        dispatch({ type: ActionTypes.SET_FAVORITES, payload: favorites });
      }
    } catch (error) {
      console.error('Error loading persisted data:', error);
    }
  };

  const persistData = async () => {
    try {
      await Promise.all([
        setItem(STORAGE_KEYS.USER_PREFERENCES, state.preferences),
        setItem(STORAGE_KEYS.SEARCH_HISTORY, state.searchHistory),
        setItem('favorites', state.favorites),
      ]);
    } catch (error) {
      console.error('Error persisting data:', error);
    }
  };

  // Actions
  const actions = {
    setUser: (user) => dispatch({ type: ActionTypes.SET_USER, payload: user }),
    setPreferences: (preferences) => dispatch({ type: ActionTypes.SET_PREFERENCES, payload: preferences }),
    addToSearchHistory: (query) => dispatch({ type: ActionTypes.ADD_TO_SEARCH_HISTORY, payload: query }),
    clearSearchHistory: () => dispatch({ type: ActionTypes.CLEAR_SEARCH_HISTORY }),
    addToFavorites: (item) => dispatch({ type: ActionTypes.ADD_TO_FAVORITES, payload: item }),
    removeFromFavorites: (item) => dispatch({ type: ActionTypes.REMOVE_FROM_FAVORITES, payload: item }),
    setLoading: (loading) => dispatch({ type: ActionTypes.SET_LOADING, payload: loading }),
    setError: (error) => dispatch({ type: ActionTypes.SET_ERROR, payload: error }),
    clearError: () => dispatch({ type: ActionTypes.CLEAR_ERROR }),
    resetState: () => dispatch({ type: ActionTypes.RESET_STATE }),
  };

  const value = {
    ...state,
    ...actions,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

// Hook to use the context
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export default AppContext;
