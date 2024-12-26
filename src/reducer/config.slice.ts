import {
  createAsyncThunk,
  createSlice,
  PayloadAction,
  ThunkDispatch,
} from "@reduxjs/toolkit";

import urlsMap from "../data/url-lookup.json";
import { API_FILTER_TYPE, API_RANGE_TYPE } from "../data-fetch-layer";
import { ROOT_STORE_TYPE } from "./store";
import { fetchCol } from "./rows.slice";
import { globalCommunicator } from "../inter-module-communicator";

export enum ENV {
  dev = "dev",
  test = "test",
  stage = "stage",
  prod = "prod",
}

export interface ROWS_QUERY_TYPE {
  dateRange: API_RANGE_TYPE;
  filters: API_FILTER_TYPE;
}

export interface DATE_OFFSET_TYPE {
  dateOffset: string;
}

export interface LIB_GLOBAL_OPTIONS_TYPE {
  noDataIcon?: string;
  dateSettings?: {
    dateFormat?: string;
  };
}

interface MASTER_CONFIG_DATA_TYPE {
  host?: string;
  env?: ENV;
  query: ROWS_QUERY_TYPE;
  options: LIB_GLOBAL_OPTIONS_TYPE;
  dateOffset?: string;
}

export interface INITIAL_STATE_TYPE {
  host: string;
  env: ENV;
  query: ROWS_QUERY_TYPE;
  options: LIB_GLOBAL_OPTIONS_TYPE;
  dateOffset?: string;
}

const initialState: INITIAL_STATE_TYPE = {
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
  async (req: { query: ROWS_QUERY_TYPE }, { dispatch, getState }) => {
    const globalState = getState() as ROOT_STORE_TYPE;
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
        await Promise.all(waitFetchCol);
        globalCommunicator.notifyAppLoaderStatus(false);
      } catch (error) {
        globalCommunicator.notifyAppLoaderStatus(false);
      }
    }
  },
);

export const configSlice = createSlice({
  name: "config",
  initialState,
  reducers: {
    initConfig: (state, action: PayloadAction<MASTER_CONFIG_DATA_TYPE>) => {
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
    setFilters: (state, action: PayloadAction<ROWS_QUERY_TYPE>) => {
      state.query = action.payload;
    },
    setDateOffset: (state, action: PayloadAction<DATE_OFFSET_TYPE>) => {
      state.dateOffset = action.payload.dateOffset;
    },
  },
});

// Action creators are generated for each case reducer function
export const { initConfig, setFilters, setDateOffset } = configSlice.actions;

export const configReducer = configSlice.reducer;
