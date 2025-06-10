import { PayloadAction } from "@reduxjs/toolkit";
import { API_FILTER_TYPE, API_RANGE_TYPE } from "../data-fetch-layer";
export declare enum ENV {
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
export declare const refetchAllRows: import("@reduxjs/toolkit").AsyncThunk<
  void,
  {
    query: ROWS_QUERY_TYPE;
  },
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
export declare const configSlice: import("@reduxjs/toolkit").Slice<
  INITIAL_STATE_TYPE,
  {
    initConfig: (
      state: import("immer/dist/internal.js").WritableDraft<INITIAL_STATE_TYPE>,
      action: PayloadAction<MASTER_CONFIG_DATA_TYPE>,
    ) => void;
    setFilters: (
      state: import("immer/dist/internal.js").WritableDraft<INITIAL_STATE_TYPE>,
      action: PayloadAction<ROWS_QUERY_TYPE>,
    ) => void;
    setDateOffset: (
      state: import("immer/dist/internal.js").WritableDraft<INITIAL_STATE_TYPE>,
      action: PayloadAction<DATE_OFFSET_TYPE>,
    ) => void;
  },
  "config"
>;
export declare const initConfig: import("@reduxjs/toolkit").ActionCreatorWithPayload<
    MASTER_CONFIG_DATA_TYPE,
    "config/initConfig"
  >,
  setFilters: import("@reduxjs/toolkit").ActionCreatorWithPayload<
    ROWS_QUERY_TYPE,
    "config/setFilters"
  >,
  setDateOffset: import("@reduxjs/toolkit").ActionCreatorWithPayload<
    DATE_OFFSET_TYPE,
    "config/setDateOffset"
  >;
export declare const configReducer: import("redux").Reducer<INITIAL_STATE_TYPE>;
export {};
