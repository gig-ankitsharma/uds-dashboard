import React, { CSSProperties } from "react";
import "./bar.css";
import { CHART_DATA_VALUE_TYPE } from ".";
export type BAR_COL_DATA_DYNAMIC_MAPPER = (
  data: CHART_DATA_VALUE_TYPE[][],
) => Promise<CHART_DATA_VALUE_TYPE[]> | CHART_DATA_VALUE_TYPE[];
interface BAR_CHART_PROP_TYPE {
  style: CSSProperties;
  configKey: string;
}
export declare function BarChart({
  configKey,
}: BAR_CHART_PROP_TYPE): React.JSX.Element;
export {};
