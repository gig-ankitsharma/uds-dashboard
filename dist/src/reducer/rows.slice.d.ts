import type { PayloadAction } from "@reduxjs/toolkit";
import { COLS_DATA_TYPE } from "../row/row";
import { CONFIG_API_AGGREGATION_TYPE } from "../data-fetch-layer";
import { TABS_TYPE } from "../row/column/column";
import { CHART_OPTIONS_TYPE } from "../types";
export interface COL_INDEX_TYPE {
  parentId: number;
  childId: number;
  tabId?: number;
}
interface FETCH_COL_REQUEST_TYPE {
  configKey: string;
}
export declare const fetchCol: import("@reduxjs/toolkit").AsyncThunk<
  (TABULAR_CHART_RESPONSE_DATA_TYPE | BAR_CHART_RESPONSE_DATA_TYPE)[],
  FETCH_COL_REQUEST_TYPE,
  {
    state?: unknown;
    dispatch?: import("redux").Dispatch;
    extra?: unknown;
    rejectValue?: unknown;
    serializedErrorType?: unknown;
    pendingMeta?: unknown;
    fulfilledMeta?: unknown;
    rejectedMeta?: unknown;
  }
>;
interface FETCH_TAB_COL_REQUEST_TYPE {
  activeTabKey: string;
  curTabKeys: string[];
}
export declare const switchTab: import("@reduxjs/toolkit").AsyncThunk<
  (TABULAR_CHART_RESPONSE_DATA_TYPE | BAR_CHART_RESPONSE_DATA_TYPE)[],
  FETCH_TAB_COL_REQUEST_TYPE,
  {
    state?: unknown;
    dispatch?: import("redux").Dispatch;
    extra?: unknown;
    rejectValue?: unknown;
    serializedErrorType?: unknown;
    pendingMeta?: unknown;
    fulfilledMeta?: unknown;
    rejectedMeta?: unknown;
  }
>;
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
export declare const isTabularChartResArrayType: (
  res: any,
) => res is TABULAR_CHART_RESPONSE_DATA_TYPE[];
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
export declare const gridSlice: import("@reduxjs/toolkit").Slice<
  ROWS_SLICE_DATA_TYPE,
  {
    addRow: (
      state: import("immer/dist/internal.js").WritableDraft<ROWS_SLICE_DATA_TYPE>,
      action: PayloadAction<{
        rowKey: string;
        colsRef: string[];
      }>,
    ) => void;
    addCol: (
      state: import("immer/dist/internal.js").WritableDraft<ROWS_SLICE_DATA_TYPE>,
      action: PayloadAction<{
        colKey: string;
        config: COLS_DATA_TYPE;
        isTab: boolean;
        configKey?: string;
        tabKeys?: string[];
      }>,
    ) => void;
    addTab: (
      state: import("immer/dist/internal.js").WritableDraft<ROWS_SLICE_DATA_TYPE>,
      action: PayloadAction<{
        tabKey: string;
        config: TABS_TYPE;
        configKey: string;
      }>,
    ) => void;
    addData: (
      state: import("immer/dist/internal.js").WritableDraft<ROWS_SLICE_DATA_TYPE>,
      action: PayloadAction<{
        configKey: string;
        config: CONFIG_DATA_TYPE;
      }>,
    ) => void;
    setLoading: (
      state: import("immer/dist/internal.js").WritableDraft<ROWS_SLICE_DATA_TYPE>,
      action: PayloadAction<{
        configKey: string;
        loading: boolean;
      }>,
    ) => void;
    setError: (
      state: import("immer/dist/internal.js").WritableDraft<ROWS_SLICE_DATA_TYPE>,
      action: PayloadAction<{
        configKey: string;
        errMsg: string;
      }>,
    ) => void;
  },
  "rows"
>;
export declare const addRow: import("@reduxjs/toolkit").ActionCreatorWithPayload<
    {
      rowKey: string;
      colsRef: string[];
    },
    "rows/addRow"
  >,
  addCol: import("@reduxjs/toolkit").ActionCreatorWithPayload<
    {
      colKey: string;
      config: COLS_DATA_TYPE;
      isTab: boolean;
      configKey?: string;
      tabKeys?: string[];
    },
    "rows/addCol"
  >,
  addTab: import("@reduxjs/toolkit").ActionCreatorWithPayload<
    {
      tabKey: string;
      config: TABS_TYPE;
      configKey: string;
    },
    "rows/addTab"
  >,
  addData: import("@reduxjs/toolkit").ActionCreatorWithPayload<
    {
      configKey: string;
      config: CONFIG_DATA_TYPE;
    },
    "rows/addData"
  >,
  setLoading: import("@reduxjs/toolkit").ActionCreatorWithPayload<
    {
      configKey: string;
      loading: boolean;
    },
    "rows/setLoading"
  >,
  setError: import("@reduxjs/toolkit").ActionCreatorWithPayload<
    {
      configKey: string;
      errMsg: string;
    },
    "rows/setError"
  >;
export declare const gridReducer: import("redux").Reducer<ROWS_SLICE_DATA_TYPE>;
export {};
