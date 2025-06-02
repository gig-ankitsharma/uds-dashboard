import React, { CSSProperties } from "react";
import "./table.css";
import {
  TRANSFORMED_TABLE_TBODY_DATA_TYPE,
  TRANSFORMED_TABLE_THEAD_DATA_TYPE,
} from "../types";
export type TABLE_COL_DATA_DYNAMIC_MAPPER = (
  data: TRANSFORMED_TABLE_DATA_TYPE[],
) => Promise<TRANSFORMED_TABLE_DATA_TYPE> | TRANSFORMED_TABLE_DATA_TYPE;
export interface TRANSFORMED_TABLE_DATA_TYPE {
  thead: TRANSFORMED_TABLE_THEAD_DATA_TYPE[];
  tbody: TRANSFORMED_TABLE_TBODY_DATA_TYPE[];
}
export declare const isTableColData: (
  obj: any,
) => obj is TABLE_COL_DATA_DYNAMIC_MAPPER;
interface TABLE_CHART_TYPE {
  style: CSSProperties;
  configKey: string;
}
export declare function TableChart({
  style,
  configKey,
}: TABLE_CHART_TYPE): React.JSX.Element;
export {};
