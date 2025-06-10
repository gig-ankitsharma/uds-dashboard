import { LABEL_MAPPING_TYPE } from "../types";
import "./charts.css";
export * from "./bar";
export * from "./table";
export * from "./donut";
export * from "./histogram";
export type CHART_DATA_VALUE_TYPE = {
  label: string | number;
  mappedLabel?: string;
  color?: string;
  hits?: Record<string, string | null>[];
  value: number | string | CHART_DATA_VALUE_TYPE[];
};
export declare function isChartDataValueArrayType(
  data: any,
): data is CHART_DATA_VALUE_TYPE[];
export declare function getColor(autoColorIndex: number): string;
export declare function addColorNestedBarResData(
  data: CHART_DATA_VALUE_TYPE[],
  mappings: LABEL_MAPPING_TYPE,
): CHART_DATA_VALUE_TYPE[];
export declare function convertToMutableData(
  rootData: CHART_DATA_VALUE_TYPE[],
): CHART_DATA_VALUE_TYPE[];
