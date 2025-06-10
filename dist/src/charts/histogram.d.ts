import React, { CSSProperties } from "react";
import { CHART_DATA_VALUE_TYPE } from ".";
interface HISTOGRAM_CHART_TYPE {
  style: CSSProperties;
  configKey: string;
}
export type HISTOGRAM_COL_DATA_DYNAMIC_MAPPER = (
  data: CHART_DATA_VALUE_TYPE[][],
) => Promise<CHART_DATA_VALUE_TYPE[]> | CHART_DATA_VALUE_TYPE[];
export declare function HistogramChart({
  configKey,
}: HISTOGRAM_CHART_TYPE): React.JSX.Element;
export {};
