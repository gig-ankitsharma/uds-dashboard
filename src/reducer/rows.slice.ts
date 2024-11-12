import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

import { ROW_TYPE } from "../row/row";
import { API_PAYLOAD_DATA_TYPE, apiHandler } from "../data-fetch-layer";
import {
  LABEL_MAPPING_TYPE,
  MASTER_INPUT_BASIC_ROW_TYPE,
  STAT_COL_MAPPING_DETAILS_TYPE,
} from "../types";
import { colors } from "../theme";
import { CHART_COL, TAB_COL, TABS_TYPE } from "../row/column/column";
import { arrayToObject } from "../common";
import { STAT_COL } from "../row/stat-column/stat-column";
import { ROOT_STORE_TYPE } from "./store";
import {
  globalCommunicator,
  MAPPING_ROW_DATA_TYPE,
  TAB_MAPPPING_ROW_DATA_TYPE,
} from "../inter-module-communicator";

// a temperary logic to use mock APIs
const filterKey =
  localStorage.getItem("use-dummy-uds-apis") === "true"
    ? "mockFilters"
    : "filters";

export interface COL_INDEX_TYPE {
  parentId: number;
  childId: number;
  tabId?: number;
}

interface API_REQUEST_TYPE {
  colIdIndexes: COL_INDEX_TYPE;
  payload: API_PAYLOAD_DATA_TYPE;
  endpoint: string;
}

export const fetchCol = createAsyncThunk(
  "rows/fetchCol",
  async (req: API_REQUEST_TYPE, { getState }) => {
    const globalState = getState() as ROOT_STORE_TYPE;
    const { host, token } = globalState.config;

    const url = host + req.endpoint;
    return await apiHandler.GET({ ...req.payload, url, token });
  },
);

export interface BAR_CHART_RESPONSE_DATA_TYPE {
  label: string;
  value: string | number | BAR_CHART_RESPONSE_DATA_TYPE;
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

export interface TABULAR_CHART_RESPONSE_DATA_TYPE {
  value: string | number;
  [key: string]: string | number;
}

const isTabularChartResType = (
  data: any,
): data is TABULAR_CHART_RESPONSE_DATA_TYPE[] => {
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

const setNestedData = (
  state: ROW_TYPE[],
  { parentId, childId, tabId }: COL_INDEX_TYPE,
  data: any[],
) => {
  const row = state[parentId];
  if (row) {
    const column = row.cols[childId];

    if ("stats" in column) {
      column.stats = data;
    } else if ("tabs" in column) {
      if (typeof tabId === "number" && "data" in data)
        column.tabs[tabId].data = data;
    }
    // non stat and tab column
    else {
      if ("data" in data) {
        column.data = data;
      }
    }
  }
};

const setNestedLoader = (
  state: ROW_TYPE[],
  { parentId, childId, tabId }: COL_INDEX_TYPE,
  loading: boolean,
) => {
  const row = state[parentId];
  if (row) {
    const column = row.cols[childId];

    if ("tabs" in column) {
      if (typeof tabId === "number") column.tabs[tabId].loading = loading;
    } else {
      column.loading = loading;
    }
  }
};

const setNestedError = (
  state: ROW_TYPE[],
  { parentId, childId, tabId }: COL_INDEX_TYPE,
  error?: string,
) => {
  const row = state[parentId];

  if (!error) {
    error = "Something went wrong";
  }

  if (row) {
    const column = row.cols[childId];

    if ("tabs" in column) {
      if (typeof tabId === "number") column.tabs[tabId].error = error;
    } else {
      column.error = error;
    }
  }
};

function initializeColorsForMapping<
  T extends LABEL_MAPPING_TYPE | Record<string, STAT_COL_MAPPING_DETAILS_TYPE>,
>(mappings: T) {
  let autoColorIndex = 0;

  for (const key in mappings) {
    if (!mappings[key].color) {
      mappings[key].color = colors[autoColorIndex++];
    }
  }

  return mappings;
}

const initialState: ROW_TYPE[] = [];

export const rowsSlice = createSlice({
  name: "rows",
  initialState,
  reducers: {
    init: (state, action: PayloadAction<MASTER_INPUT_BASIC_ROW_TYPE[]>) => {
      const config = action.payload;

      for (let i = 0; i < config.length; ++i) {
        const curConf = config[i];
        if ("cols" in curConf) {
          const r: ROW_TYPE = {
            id: i,
            cols: [],
          };

          for (const col of curConf.cols) {
            // column is of tab type
            if ("tabs" in col) {
              const colData: TAB_COL = {
                title: col.title,
                tabs: [],
                iconName: col.icon,
                span: col.span,
              };

              let rowMapping: TAB_MAPPPING_ROW_DATA_TYPE = {
                tabs: [],
              };
              for (const tab of col.tabs) {
                const curTabData: TABS_TYPE = {
                  value: tab.value,
                  isActive: tab.isActive ? true : false,
                  type: tab.type,
                  data: null,
                  api: {
                    payload: {
                      range: tab.range,
                      filters: tab[filterKey],
                      aggregations: tab.aggr,
                    },
                  },
                  endpoint: tab.endpoint,
                  loading: true,
                  error: "",
                };

                if (tab.mappings) {
                  if (typeof tab.mappings === "function") {
                    rowMapping.tabs.push(tab.mappings);
                  } else {
                    let curData = arrayToObject(
                      tab.mappings,
                      (item) => item.key,
                    );

                    curData = initializeColorsForMapping(curData);

                    rowMapping.tabs.push(curData);
                  }
                }
                // adding a null to preserve tab index in the row mapping -> column mappings
                else {
                  rowMapping.tabs.push(null);
                }

                if (tab.options) {
                  curTabData.options = tab.options;
                }

                colData.tabs.push(curTabData);
              }

              r.cols.push(colData);
              globalCommunicator.mappings.push(rowMapping);
            }
            // or the column is of flat level object
            else {
              const rowMapping: MAPPING_ROW_DATA_TYPE[] = [];
              // chart column
              if ("title" in col) {
                const colData: CHART_COL = {
                  type: col.type,
                  data: null,
                  title: col.title,
                  iconName: col.icon,
                  api: {
                    payload: {
                      range: col.range,
                      filters: col[filterKey],
                      aggregations: col.aggr,
                    },
                  },
                  endpoint: col.endpoint,
                  span: col.span,
                  loading: true,
                  error: "",
                };

                let colMapping: MAPPING_ROW_DATA_TYPE = null;
                if (col.mappings) {
                  if (typeof col.mappings === "function") {
                    colMapping = col.mappings;
                  } else {
                    if (col.mappings) {
                      colMapping = arrayToObject(
                        col.mappings,
                        (item) => item.key,
                      );

                      colMapping = initializeColorsForMapping(colMapping);
                    }
                  }
                }

                if (col.options) {
                  colData.options = col.options;
                }

                rowMapping.push(colMapping);
                r.cols.push(colData);
              }
              // stat column
              else {
                const colData: STAT_COL = {
                  endpoint: col.endpoint,
                  api: {
                    payload: {
                      range: col.range,
                      filters: col[filterKey],
                      aggregations: col.aggr,
                    },
                  },
                  stats: null,
                  loading: true,
                  error: "",
                };

                let colMapping: MAPPING_ROW_DATA_TYPE = null;
                if (typeof col.mappings === "function") {
                  colMapping = col.mappings;
                } else {
                  colMapping = arrayToObject(col.mappings, (item) => item.key);
                  colMapping = initializeColorsForMapping(colMapping);
                }

                rowMapping.push(colMapping);
                r.cols.push(colData);
              }
              globalCommunicator.mappings.push(rowMapping);
            }
          }

          state.push(r);
        }
      }
    },
    updateColors: (
      state,
      action: PayloadAction<MASTER_INPUT_BASIC_ROW_TYPE[]>,
    ) => {},
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCol.pending, (state, action) => {
        const colIdIndexes = action.meta.arg.colIdIndexes;
        setNestedLoader(state, { ...colIdIndexes }, true);
      })
      .addCase(fetchCol.fulfilled, (state, action) => {
        const colIdIndexes = action.meta.arg.colIdIndexes;
        setNestedLoader(state, { ...colIdIndexes }, false);
        setNestedData(state, { ...colIdIndexes }, action.payload);
      })
      .addCase(fetchCol.rejected, (state, action) => {
        const err = action.error.message;
        const colIdIndexes = action.meta.arg.colIdIndexes;
        setNestedLoader(state, { ...colIdIndexes }, false);
        setNestedError(state, { ...colIdIndexes }, err);
      });
  },
});

// Action creators are generated for each case reducer function
export const { init } = rowsSlice.actions;

export const rowReducer = rowsSlice.reducer;
