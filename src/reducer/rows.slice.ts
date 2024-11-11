import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

import { ROW_TYPE } from "../row/row";
import { API_PAYLOAD_DATA_TYPE, apiHandler } from "../data-fetch-layer";
import {
  LABEL_MAPPING_TYPE,
  MASTER_INPUT_BASIC_ROW_TYPE,
  STAT_COL_MAPPING_DETAILS_TYPE,
} from "../types";
import { colors, defaultColor } from "../theme";
import { CHART_COL, TAB_COL, TABS_TYPE } from "../row/column/column";
import { arrayToObject } from "../common";
import { STAT_CARD_DATA_TYPE, STAT_COL } from "../row/stat-column/stat-column";
import { globalResponseDataMapper } from "../charts";
import { ROOT_STORE_TYPE } from "./store";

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

const setNestedData = (
  state: ROW_TYPE[],
  { parentId, childId, tabId }: COL_INDEX_TYPE,
  data: any[],
) => {
  const row = state[parentId];
  if (row) {
    const column = row.cols[childId];

    if ("stats" in column) {
      // TODO: use the stat card mapping function to set the data in the cards
      // for (let i = 0; i < data.length; i++) {
      //   const curDataPerAggr = data[i];
      // }
      if ("stats" in data[0]) {
        for (const key in data[0].stats) {
          column.stats[key].text = data[0].stats[key];
        }
      }
    } else if ("tabs" in column) {
      if (typeof tabId === "number" && "data" in data)
        column.tabs[tabId].data = globalResponseDataMapper(
          data[0],
          column.tabs[tabId].api.mappings,
        );
    } else {
      if ("data" in data) {
        column.data = globalResponseDataMapper(data[0], column.api.mappings);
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
          const rowData = curConf;

          const r: ROW_TYPE = {
            id: i,
            cols: [],
          };

          for (const col of rowData.cols) {
            // column is of tab type
            if ("tabs" in col) {
              const colData: TAB_COL = {
                title: col.title,
                tabs: [],
                iconName: col.icon,
                span: col.span,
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
                    curTabData.api.mappings = tab.mappings;
                  } else {
                    curTabData.api.mappings = arrayToObject(
                      tab.mappings,
                      (item) => item.key,
                    );
                  }

                  if (curTabData.api.mappings) {
                    const curMappings = curTabData.api.mappings;

                    if (typeof curMappings === "object") {
                      curTabData.api.mappings =
                        initializeColorsForMapping(curMappings);
                    }
                  }
                }

                if (tab.options) {
                  curTabData.options = tab.options;
                }

                colData.tabs.push(curTabData);
              }

              r.cols.push(colData);
            }
            // or the column is of flat level object
            else {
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

                if (col.mappings) {
                  if (typeof col.mappings === "function") {
                    colData.api.mappings = col.mappings;
                  } else {
                    colData.api.mappings = arrayToObject(
                      col.mappings,
                      (item) => item.key,
                    );
                  }

                  if (typeof colData.api.mappings === "object") {
                    colData.api.mappings = initializeColorsForMapping(
                      colData.api.mappings,
                    );
                  }
                }

                if (col.options) {
                  colData.options = col.options;
                }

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
                    mappings: arrayToObject(col.mappings, (item) => item.key),
                  },
                  stats: {},
                  loading: true,
                  error: "",
                };

                const colorsMap = initializeColorsForMapping(
                  colData.api.mappings,
                );
                for (const key in colData.api.mappings) {
                  const statData: STAT_CARD_DATA_TYPE = {
                    text: "",
                    iconName: colData.api.mappings[key].icon,
                    subText: colData.api.mappings[key].value ?? "<empty text>",
                    color: colorsMap[key].color ?? defaultColor,
                  };

                  colData.stats[key] = statData;
                }

                r.cols.push(colData);
              }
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
