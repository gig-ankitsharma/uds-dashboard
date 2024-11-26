import { createListenerMiddleware } from "@reduxjs/toolkit";
import { globalCommunicator } from "../inter-module-communicator";
import { ROOT_STORE_TYPE } from "./store";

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

export default listenerMiddleware;
