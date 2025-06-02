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
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import urlsMap from "../data/url-lookup.json";
import { fetchCol } from "./rows.slice";
import { globalCommunicator } from "../inter-module-communicator";
export var ENV;
(function (ENV) {
  ENV["dev"] = "dev";
  ENV["test"] = "test";
  ENV["stage"] = "stage";
  ENV["prod"] = "prod";
})(ENV || (ENV = {}));
const initialState = {
  host: "",
  env: ENV.dev,
  query: {
    dateRange: {
      key: "",
      startDate: "",
      endDate: "",
    },
    filters: [],
  },
  options: {
    noDataIcon: "",
  },
  dateOffset: "",
};
export const refetchAllRows = createAsyncThunk(
  "config/refetchAllRows",
  (req_1, _a) =>
    __awaiter(
      void 0,
      [req_1, _a],
      void 0,
      function* (req, { dispatch, getState }) {
        const globalState = getState();
        const configKeys = globalState.grid.configKeys;
        dispatch(setFilters(req.query));
        const waitFetchCol = [];
        for (const key of configKeys) {
          waitFetchCol.push(
            dispatch(
              fetchCol({
                configKey: key,
              }),
            ),
          );
        }
        if (globalCommunicator.notifyAppLoaderStatus) {
          try {
            globalCommunicator.notifyAppLoaderStatus(true);
            yield Promise.all(waitFetchCol);
            globalCommunicator.notifyAppLoaderStatus(false);
          } catch (error) {
            globalCommunicator.notifyAppLoaderStatus(false);
          }
        }
      },
    ),
);
export const configSlice = createSlice({
  name: "config",
  initialState,
  reducers: {
    initConfig: (state, action) => {
      const { host, env, query, options, dateOffset } = action.payload;
      if (host) {
        state.host = host;
      } else {
        if (env) {
          state.host = urlsMap[env];
          state.env = env;
        } else {
          state.host = urlsMap[ENV.dev];
          state.env = ENV.dev;
        }
      }
      state.query = query;
      state.options = options;
      if (dateOffset) state.dateOffset = dateOffset;
    },
    setFilters: (state, action) => {
      state.query = action.payload;
    },
    setDateOffset: (state, action) => {
      state.dateOffset = action.payload.dateOffset;
    },
  },
});
// Action creators are generated for each case reducer function
export const { initConfig, setFilters, setDateOffset } = configSlice.actions;
export const configReducer = configSlice.reducer;
