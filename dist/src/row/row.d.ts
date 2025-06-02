import React from "react";
import "./row.css";
import { CHART_COL, STAT_COL, TAB_COL } from "./column/column";
import { ENV, LIB_GLOBAL_OPTIONS_TYPE, ROWS_QUERY_TYPE } from "../reducer";
import { MASTER_INPUT_BASIC_ROW_TYPE } from "../types";
export type COLS_DATA_TYPE = STAT_COL | CHART_COL | TAB_COL;
interface ROWS_INPUT_DATA_TYPE {
  input: MASTER_INPUT_BASIC_ROW_TYPE[];
  env?: ENV;
  host?: string;
  query: ROWS_QUERY_TYPE;
  options: LIB_GLOBAL_OPTIONS_TYPE;
  dateOffset?: string;
}
export declare function Rows({
  input,
  env,
  host,
  query,
  options,
  dateOffset,
}: ROWS_INPUT_DATA_TYPE): React.JSX.Element;
export declare function LoadingTableShimmer({
  needHeader,
}: {
  needHeader?: boolean;
}): React.JSX.Element;
export {};
