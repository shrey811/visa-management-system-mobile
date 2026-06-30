import { configureStore } from '@reduxjs/toolkit';
import {
  persistStore,
  persistReducer,
} from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createLogger } from 'redux-logger';

import { rootReducer } from './rootReducer';
import { STORAGE_KEY } from '../globalConstants/rootConstants';

const persistConfig = {
  key: STORAGE_KEY,
  storage: AsyncStorage,
  loading: false,
  version: 1,
  blacklist: [],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

const configuredStore = (preloadedState?: undefined) => {
  const loggerMiddleware = createLogger();
  const isDev = __DEV__;

  const defaultMiddlewareOptions = {
    immutableCheck: isDev ? { warnAfter: 200 } : false,
    serializableCheck: false,
  };

  const store = configureStore({
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware(defaultMiddlewareOptions)
    ,
    preloadedState,
  });

  return store;
};

const store = configuredStore();
const persistor = persistStore(store);

export { store, persistor };
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
