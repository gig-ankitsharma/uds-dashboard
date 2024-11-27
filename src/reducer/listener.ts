import { createListenerMiddleware } from "@reduxjs/toolkit";
import { globalCommunicator } from "../inter-module-communicator";
import { ROOT_STORE_TYPE } from "./store";
import { setLoading } from "./rows.slice";

const listenerMiddleware = createListenerMiddleware<ROOT_STORE_TYPE>();

// Listen on all actions
listenerMiddleware.startListening({
  // return true in predicate to trigger effect
  predicate: (action, currentState, previousState) => {
    return false;
  },
  effect: async (action, listenerApi) => {},
});

// listen on only setLoading
listenerMiddleware.startListening({
  actionCreator: setLoading,
  effect: async (action, listenerApi) => {
    const state = listenerApi.getState();
    const { configKeys, config } = state.grid;

    let globalLoadingStopped = true;
    for (let i = 0; i < configKeys.length; i++) {
      const key = configKeys[i];
      if (config[key].loading.show) {
        globalLoadingStopped = false;
        break;
      }
    }

    if (globalLoadingStopped) {
      if (globalCommunicator.notifyAppLoaderStatus) {
        console.log("Loading is now false");
        globalCommunicator.notifyAppLoaderStatus(false);
      }
    }
  },
});

export default listenerMiddleware;
