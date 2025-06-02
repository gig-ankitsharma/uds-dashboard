import React from "react";
import { ENV, ROWS_QUERY_TYPE, LIB_GLOBAL_OPTIONS_TYPE } from "./reducer";
import "./lib.css";
import { MASTER_INPUT_BASIC_ROW_TYPE } from "./types";
export default function LSQ_DASHBOARD_LIB({
  rowData,
  env,
  host,
  query,
  options,
  getToken,
  notifyAppLoaderStatus,
  dateOffset,
}: {
  rowData: MASTER_INPUT_BASIC_ROW_TYPE[];
  env?: ENV;
  host?: string;
  query: ROWS_QUERY_TYPE;
  options?: LIB_GLOBAL_OPTIONS_TYPE;
  getToken: () => Promise<string>;
  notifyAppLoaderStatus: (loadingStatus: boolean) => void;
  dateOffset?: string;
}): React.JSX.Element;
