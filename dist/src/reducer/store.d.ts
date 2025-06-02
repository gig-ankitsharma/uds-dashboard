import { Middleware } from "@reduxjs/toolkit";
export declare const store: import("@reduxjs/toolkit/dist/configureStore").ToolkitStore<
  {
    grid: import("./rows.slice").ROWS_SLICE_DATA_TYPE;
    config: import("./config.slice").INITIAL_STATE_TYPE;
  },
  import("redux").AnyAction,
  Middleware<{}, any, import("redux").Dispatch<import("redux").AnyAction>>[]
>;
export type ROOT_STORE_TYPE = ReturnType<typeof store.getState>;
export type ROOT_STORE_DISPATCH_TYPE = typeof store.dispatch;
