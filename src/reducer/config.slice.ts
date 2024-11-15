import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";

import urlsMap from "../data/url-lookup.json";
import { API_RANGE_TYPE } from "../data-fetch-layer";
import { ROOT_STORE_TYPE } from "./store";
import { setLoading } from "./rows.slice";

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
  async (req: { filters: ROWS_FILTERS_TYPE }, { dispatch, getState }) => {
    const globalState = getState() as ROOT_STORE_TYPE;
    const allRowsData = globalState.rows;

    dispatch(setFilters(req.filters));

    for (let i = 0; i < allRowsData.length; i++) {
      const row = allRowsData[i];

      for (let j = 0; j < row.cols.length; j++) {
        const column = row.cols[j];

        if ("tabs" in column) {
          for (let k = 0; k < column.tabs.length; k++) {
            const curTab = column.tabs[k];
            if (curTab.isActive) {
              dispatch(setLoading({ parentId: i, childId: j, tabId: k }));
            }
          }
        } else {
          dispatch(setLoading({ parentId: i, childId: j }));
        }
      }
    }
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
});

// Action creators are generated for each case reducer function
export const { initConfig, setFilters } = configSlice.actions;

export const configReducer = configSlice.reducer;
