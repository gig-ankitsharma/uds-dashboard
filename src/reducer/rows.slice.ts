import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

import { ROW_TYPE } from "../row/row";
import { API_PAYLOAD_DATA_TYPE, apiHandler } from "../data-fetch-layer";
import { ROOT_STORE_TYPE } from "./store";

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
    const { host, token, filters } = globalState.config;

    const url = host + req.endpoint;
    return await apiHandler.GET({
      ...req.payload,
      range: filters.dateRange,
      url,
      token,
    });
  },
);

interface BAR_RES_DATA_ATTRIBUTE_TYPE {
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
    }
    // tab column
    else if ("tabs" in column) {
      if (typeof tabId === "number") column.tabs[tabId].data = data;
    }
    // basic column (i.e. no stat and tab)
    else {
      column.data = data;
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
      if (typeof tabId === "number")
        column.tabs[tabId].loading = {
          ...column.tabs[tabId].loading,
          show: loading,
        };
    } else {
      column.loading = {
        ...column.loading,
        show: loading,
      };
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
    const col = row.cols[childId];

    if ("tabs" in col) {
      if (typeof tabId === "number") col.tabs[tabId].error = error;
    } else {
      col.error = error;
    }
  }
};

const initialState: ROW_TYPE[] = [];

export const rowsSlice = createSlice({
  name: "rows",
  initialState,
  reducers: {
    init: (state, action: PayloadAction<ROW_TYPE[]>) => {
      const rows = action.payload;
      for (let i = 0; i < rows.length; i++) {
        state.push(rows[i]);
      }
    },
    setLoading: (state, action: PayloadAction<COL_INDEX_TYPE>) => {
      const { parentId, childId, tabId } = action.payload;

      const row = state[parentId];
      const col = row.cols[childId];

      if ("tabs" in col) {
        if (typeof tabId === "number")
          col.tabs[tabId].loading = {
            ...col.tabs[tabId].loading,
            show: true,
          };
      } else {
        col.loading = {
          ...col.loading,
          show: true,
        };
      }
    },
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
export const { init, setLoading } = rowsSlice.actions;

export const rowReducer = rowsSlice.reducer;
