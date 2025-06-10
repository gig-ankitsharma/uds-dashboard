import React, { CSSProperties } from "react";
import "./donut.css";
import { CHART_DATA_VALUE_TYPE } from ".";
export interface TRANSFORMED_DONUT_COL_DATA_TYPE extends CHART_DATA_VALUE_TYPE {
  count: number;
  value: number | string | TRANSFORMED_DONUT_COL_DATA_TYPE[];
}
export type DONUT_COL_DATA_DYNAMIC_MAPPER = (
  data: CHART_DATA_VALUE_TYPE[][],
) =>
  | Promise<TRANSFORMED_DONUT_COL_DATA_TYPE[]>
  | TRANSFORMED_DONUT_COL_DATA_TYPE[];
interface DONUT_CHART_TYPE {
  style: CSSProperties;
  configKey: string;
}
export declare function DonutChart({
  configKey,
}: DONUT_CHART_TYPE): React.JSX.Element;
export {};
