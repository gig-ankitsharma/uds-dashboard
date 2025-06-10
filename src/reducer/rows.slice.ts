import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

import { COLS_DATA_TYPE } from "../row/row";
import {
  API_PAYLOAD_DATA_TYPE,
  apiHandler,
  CONFIG_API_AGGREGATION_TYPE,
} from "../data-fetch-layer";
import { ROOT_STORE_TYPE } from "./store";
import { TABS_TYPE } from "../row/column/column";
import { CHART_OPTIONS_TYPE } from "../types";
import { globalCommunicator } from "../inter-module-communicator";

export interface COL_INDEX_TYPE {
  parentId: number;
  childId: number;
  tabId?: number;
}

interface FETCH_COL_REQUEST_TYPE {
  configKey: string;
}

export const fetchCol = createAsyncThunk(
  "rows/fetchCol",
  async (req: FETCH_COL_REQUEST_TYPE, { getState }) => {
    const globalState = getState() as ROOT_STORE_TYPE;
    const { host, query, dateOffset } = globalState.config;

    const { aggregations } = globalState.grid.config[req.configKey];

    const normalizedApiReqPayload: API_PAYLOAD_DATA_TYPE = {
      globalFilters: query.filters,
      aggregations,
      range: query.dateRange,
    };

    return await apiHandler.GET({
      ...normalizedApiReqPayload,
      host,
      dateOffset,
    });
  },
);

interface FETCH_TAB_COL_REQUEST_TYPE {
  activeTabKey: string;
  curTabKeys: string[];
}

export const switchTab = createAsyncThunk(
  "rows/switchTab",
  async (req: FETCH_TAB_COL_REQUEST_TYPE, { getState }) => {
    const globalState = getState() as ROOT_STORE_TYPE;
    const { host, query, dateOffset } = globalState.config;

    const configKey = globalState.grid.tabs[req.activeTabKey].configKey;

    const { aggregations } = globalState.grid.config[configKey];

    if (globalCommunicator.notifyAppLoaderStatus)
      globalCommunicator.notifyAppLoaderStatus(true);

    const normalizedApiReqPayload: API_PAYLOAD_DATA_TYPE = {
      globalFilters: query.filters,
      aggregations,
      range: query.dateRange,
    };

    const res = await apiHandler.GET({
      ...normalizedApiReqPayload,
      host,
      dateOffset,
    });

    return res;
  },
);

export interface BAR_RES_DATA_ATTRIBUTE_TYPE {
  label: string;
  value: string | number | BAR_RES_DATA_ATTRIBUTE_TYPE[];
}

export interface BAR_CHART_RESPONSE_DATA_TYPE {
  data: BAR_RES_DATA_ATTRIBUTE_TYPE[];
  errors: {
    [key: string]: string[];
  };
  success: boolean;
  status: "SUCCESS" | "ERROR";
}

export interface TABULAR_CHART_RESPONSE_DATA_TYPE {
  data: {
    value: string | number;
    [key: string]: string | number;
  }[];
  errors: {
    [key: string]: string[];
  };
  success: boolean;
  status: "SUCCESS" | "ERROR";
}

const isBarChartResType = (
  data: any,
): data is BAR_CHART_RESPONSE_DATA_TYPE[] => {
  if ("label" in data && typeof data.label === "string") {
    if ("value" in data) {
      if (
        typeof data.value === "string" ||
        typeof data.value === "number" ||
        typeof data.value === "object"
      ) {
        return true;
      }
    }
  }

  return false;
};

const isTabularChartResType = (
  data: any,
): data is TABULAR_CHART_RESPONSE_DATA_TYPE => {
  // check for [key: string]: string | number;
  for (const key in data) {
    if (typeof data[key] !== "string" && typeof data[key] !== "number") {
      return false;
    }
  }

  // check for value: string | number;
  if (
    "value" in data &&
    (typeof data.value === "string" || typeof data.value === "number")
  ) {
    return true;
  }

  return false;
};

export const isTabularChartResArrayType = (
  res: any,
): res is TABULAR_CHART_RESPONSE_DATA_TYPE[] => {
  for (let i = 0; i < res.length; i++) {
    const { data } = res[i];
    if (data) {
      for (let j = 0; j < data.length; j++) {
        const curData = data[j];
        if (!isTabularChartResType(curData)) {
          return false;
        }
      }
    } else {
      return false;
    }
  }

  return true;
};

export interface CHART_BASIC_INPUT_PROPS_DATA_TYPE {
  loading: boolean;
  data: TABULAR_CHART_RESPONSE_DATA_TYPE[] | BAR_CHART_RESPONSE_DATA_TYPE[];
}

export interface CONFIG_DATA_TYPE extends CHART_OPTIONS_TYPE {
  data:
    | null
    | TABULAR_CHART_RESPONSE_DATA_TYPE[]
    | BAR_CHART_RESPONSE_DATA_TYPE[];
  aggregations: CONFIG_API_AGGREGATION_TYPE[];
  loading: {
    show: boolean;
  };
  error: string;
}

export interface ROWS_SLICE_DATA_TYPE {
  rowkeys: string[];
  rows: {
    [key: string]: {
      colsRef: string[];
    };
  };
  colKeys: string[];
  cols: {
    [key: string]: {
      config: COLS_DATA_TYPE;
      configKey?: string;
      tabKeys?: string[];
    };
  };
  tabsKeys: string[];
  tabs: {
    [key: string]: {
      config: TABS_TYPE;
      configKey: string;
    };
  };
  configKeys: string[];
  config: {
    [key: string]: CONFIG_DATA_TYPE;
  };
}

const initialState = {
  rowkeys: [],
  rows: {},
  colKeys: [],
  cols: {},
  tabsKeys: [],
  tabs: {},
  configKeys: [],
  config: {},
} as ROWS_SLICE_DATA_TYPE;

export const gridSlice = createSlice({
  name: "rows",
  initialState,
  reducers: {
    addRow: (
      state,
      action: PayloadAction<{ rowKey: string; colsRef: string[] }>,
    ) => {
      const { rowKey, colsRef } = action.payload;
      state.rows[rowKey] = {
        colsRef: colsRef,
      };

      if (state.rowkeys.length > 0) {
        const { rowkeys } = state;
        for (let i = 0; i < rowkeys.length; i++) {
          const key = rowkeys[i];

          if (key === rowKey) {
            return;
          }
        }
      }

      state.rowkeys.push(rowKey);
    },
    addCol: (
      state,
      action: PayloadAction<{
        colKey: string;
        config: COLS_DATA_TYPE;
        isTab: boolean;
        configKey?: string;
        tabKeys?: string[];
      }>,
    ) => {
      const { colKey, config, isTab, configKey, tabKeys } = action.payload;
      state.cols[colKey] = {
        config,
      };

      if (isTab) {
        state.cols[colKey].tabKeys = tabKeys;
      } else {
        state.cols[colKey].configKey = configKey;
      }

      if (state.colKeys.length > 0) {
        const { colKeys } = state;
        for (let i = 0; i < colKeys.length; i++) {
          const key = colKeys[i];

          if (key === colKey) {
            return;
          }
        }
      }

      state.colKeys.push(colKey);
    },
    addTab: (
      state,
      action: PayloadAction<{
        tabKey: string;
        config: TABS_TYPE;
        configKey: string;
      }>,
    ) => {
      const { tabKey, config, configKey } = action.payload;
      state.tabs[tabKey] = {
        config,
        configKey,
      };

      if (state.tabsKeys.length > 0) {
        const { tabsKeys } = state;
        for (let i = 0; i < tabsKeys.length; i++) {
          const key = tabsKeys[i];

          if (key === tabKey) {
            return;
          }
        }
      }

      state.tabsKeys.push(tabKey);
    },
    addData: (
      state,
      action: PayloadAction<{ configKey: string; config: CONFIG_DATA_TYPE }>,
    ) => {
      const { configKey, config } = action.payload;
      state.config[configKey] = config;

      if (state.configKeys.length > 0) {
        const { configKeys } = state;
        for (let i = 0; i < configKeys.length; i++) {
          const key = configKeys[i];

          if (key === configKey) {
            return;
          }
        }
      }

      state.configKeys.push(configKey);
    },
    setLoading: (
      state,
      action: PayloadAction<{ configKey: string; loading: boolean }>,
    ) => {
      const { configKey, loading } = action.payload;

      state.config[configKey].loading = {
        ...state.config[configKey].loading,
        show: loading,
      };
    },
    setError: (
      state,
      action: PayloadAction<{ configKey: string; errMsg: string }>,
    ) => {
      const { configKey, errMsg } = action.payload;
      state.config[configKey].error = errMsg;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchCol - START
      .addCase(fetchCol.pending, (state, action) => {
        const key = action.meta.arg.configKey;
        state.config[key].loading = {
          ...state.config[key].loading,
          show: true,
        };
        state.config[key].data = null;
        state.config[key].error = "";
      })
      .addCase(fetchCol.fulfilled, (state, action) => {
        const key = action.meta.arg.configKey;
        state.config[key].loading = {
          ...state.config[key].loading,
          show: false,
        };

        // TODO: check why there is incopatibility
        // @ts-ignore
        state.config[key].data = action.payload;

        state.config[key].fetchDataStatus = false;
      })
      .addCase(fetchCol.rejected, (state, action) => {
        const error = action.error.message;
        const key = action.meta.arg.configKey;

        state.config[key].loading = {
          ...state.config[key].loading,
          show: false,
        };

        state.config[key].error =
          error || "Something went wrong, Please try again";

        state.config[key].fetchDataStatus = false;
      })
      // fetchCol - END
      // switchTab - START
      .addCase(switchTab.pending, (state, action) => {
        const { curTabKeys, activeTabKey } = action.meta.arg;

        // set all to loading and set all active property to false
        // and reset the error
        // so that the tab switch button will be disabled
        for (const index in curTabKeys) {
          const key = curTabKeys[index];

          state.tabs[key].config.isActive = false;

          const configKey = state.tabs[key].configKey;
          state.config[configKey].loading = {
            ...state.config[configKey].loading,
            show: true,
          };
          state.config[configKey].data = null;
          state.config[configKey].error = "";
        }
      })
      .addCase(switchTab.fulfilled, (state, action) => {
        const { curTabKeys, activeTabKey } = action.meta.arg;

        for (const index in curTabKeys) {
          const key = curTabKeys[index];

          const configKey = state.tabs[key].configKey;

          state.config[configKey].loading = {
            ...state.config[configKey].loading,
            show: false,
          };
        }

        const activeConfigKey = state.tabs[activeTabKey].configKey;

        // TODO: check why there is incopatibility
        // @ts-ignore
        state.config[activeConfigKey].data = action.payload;

        state.tabs[activeTabKey].config.isActive = true;
      })
      .addCase(switchTab.rejected, (state, action) => {
        const { curTabKeys, activeTabKey } = action.meta.arg;

        for (const index in curTabKeys) {
          const key = curTabKeys[index];

          const configKey = state.tabs[key].configKey;

          state.config[configKey].loading = {
            ...state.config[configKey].loading,
            show: false,
          };
        }

        const activeConfigKey = state.tabs[activeTabKey].configKey;
        const error = action.error.message;
        state.config[activeConfigKey].error =
          error || "Something went wrong, Please try again";

        state.tabs[activeTabKey].config.isActive = true;
      });
    // switchTab - END
  },
});

// Action creators are generated for each case reducer function
export const { addRow, addCol, addTab, addData, setLoading, setError } =
  gridSlice.actions;

export const gridReducer = gridSlice.reducer;
