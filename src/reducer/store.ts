import { createListenerMiddleware, isAnyOf } from "@reduxjs/toolkit";
import { configureStore } from "@reduxjs/toolkit";
import { gridReducer } from "./rows.slice";
import { configReducer } from "./config.slice";
import { globalCommunicator } from "../inter-module-communicator";

// TODO: why these errors
const listenerMiddleware = createListenerMiddleware<ROOT_STORE_TYPE>();

listenerMiddleware.startListening({
  predicate: (action, currentState, previousState) => {
    const { configKeys, config } = currentState.grid;

    let globalLoadingStopped = true;
    for (let i = 0; i < configKeys.length; i++) {
      const key = configKeys[i];
      if (config[key].loading.show) {
        globalLoadingStopped = false;
        break;
      }
    }

    return globalLoadingStopped;
  },
  effect: async (action, listenerApi) => {
    console.log("Loading is now false");

    if (globalCommunicator.notifyAppLoaderStatus)
      globalCommunicator.notifyAppLoaderStatus(false);
  },
});

export const store = configureStore({
  reducer: {
    grid: gridReducer,
    config: configReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(listenerMiddleware.middleware),
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type ROOT_STORE_TYPE = ReturnType<typeof store.getState>;
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type ROOT_STORE_DISPATCH_TYPE = typeof store.dispatch;
