import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";

import urlsMap from "../data/url-lookup.json";
import { API_RANGE_TYPE } from "../data-fetch-layer";
import { ROOT_STORE_TYPE } from "./store";
import { fetchCol } from "./rows.slice";

export enum ENV {
  dev = "dev",
  test = "test",
  stage = "stage",
  prod = "prod",
}

export interface ROWS_FILTERS_TYPE {
  dateRange: API_RANGE_TYPE;
}

export interface LIB_GLOBAL_OPTIONS_TYPE {
  noDataIcon: string;
}

interface MASTER_CONFIG_DATA_TYPE {
  host?: string;
  env: ENV;
  token: string;
  filters: ROWS_FILTERS_TYPE;
  options: LIB_GLOBAL_OPTIONS_TYPE;
}

export interface INITIAL_STATE_TYPE {
  host: string;
  env: ENV;
  token: string;
  filters: ROWS_FILTERS_TYPE;
  options: LIB_GLOBAL_OPTIONS_TYPE;
}

const initialState: INITIAL_STATE_TYPE = {
  host: "",
  env: ENV.dev,
  token: "",
  filters: {
    dateRange: {
      key: "",
      startDate: "",
      endDate: "",
    },
  },
  options: {
    noDataIcon: "",
  },
};

export const refetchAllRows = createAsyncThunk(
  "config/refetchAllRows",
  async (req, { dispatch, getState }) => {
    const globalState = getState() as ROOT_STORE_TYPE;
    const configKeys = globalState.grid.configKeys;

    for (const key of configKeys) {
      dispatch(
        fetchCol({
          configKey: key,
        }),
      );
    }

    return {};
  },
);

export const configSlice = createSlice({
  name: "config",
  initialState,
  reducers: {
    initConfig: (state, action: PayloadAction<MASTER_CONFIG_DATA_TYPE>) => {
      const { host, env, token, filters, options } = action.payload;
      if (host) {
        state.host = host;
      } else {
        state.host = urlsMap[env];
      }
      state.env = env;
      state.token = token;
      state.filters = filters;
      state.options = options;
    },
    setFilters: (state, action: PayloadAction<ROWS_FILTERS_TYPE>) => {
      state.filters = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchCol - START
      .addCase(refetchAllRows.pending, (state, action) => {
        console.log(1);
      })
      .addCase(refetchAllRows.fulfilled, (state, action) => {
        console.log(2);
      })
      .addCase(refetchAllRows.rejected, (state, action) => {
        console.log(3);
      });
  },
});

// Action creators are generated for each case reducer function
export const { initConfig, setFilters } = configSlice.actions;

export const configReducer = configSlice.reducer;
