var __awaiter =
  (this && this.__awaiter) ||
  function (thisArg, _arguments, P, generator) {
    function adopt(value) {
      return value instanceof P
        ? value
        : new P(function (resolve) {
            resolve(value);
          });
    }
    return new (P || (P = Promise))(function (resolve, reject) {
      function fulfilled(value) {
        try {
          step(generator.next(value));
        } catch (e) {
          reject(e);
        }
      }
      function rejected(value) {
        try {
          step(generator["throw"](value));
        } catch (e) {
          reject(e);
        }
      }
      function step(result) {
        result.done
          ? resolve(result.value)
          : adopt(result.value).then(fulfilled, rejected);
      }
      step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
  };
import { createListenerMiddleware } from "@reduxjs/toolkit";
import { globalCommunicator } from "../inter-module-communicator";
import { setLoading } from "./rows.slice";
const listenerMiddleware = createListenerMiddleware();
// Listen on all actions
listenerMiddleware.startListening({
  // return true in predicate to trigger effect
  predicate: (action, currentState, previousState) => {
    if (action.type === "rows/fetchCol/rejected") {
      return true;
    }
    return false;
  },
  effect: (action, listenerApi) =>
    __awaiter(void 0, void 0, void 0, function* () {
      const state = listenerApi.getState();
      const { configKeys, config } = state.grid;
      checkLoadingStatus(configKeys, config);
    }),
});
// listen on only setLoading
listenerMiddleware.startListening({
  actionCreator: setLoading,
  effect: (action, listenerApi) =>
    __awaiter(void 0, void 0, void 0, function* () {
      const state = listenerApi.getState();
      const { configKeys, config } = state.grid;
      checkLoadingStatus(configKeys, config);
    }),
});
function checkLoadingStatus(configKeys, config) {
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
}
export default listenerMiddleware;
