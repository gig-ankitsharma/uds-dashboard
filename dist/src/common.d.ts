import { CHART_DATA_VALUE_TYPE } from "./charts";
export declare const LSQ_DASHBOARD_ROOT_ELEM_ID = "lsq-unified-dashboard-root";
export declare const arrayToObject: <
  T extends Record<K, any>,
  K extends keyof any,
>(
  array: T[] | undefined,
  getKey: (item: T) => K,
) => Record<K, T>;
export declare const addAlphaToHex: (
  hex: string,
  alphaPercentage: number,
) => string;
export declare const getIntervalForHistogram: (
  startDate: string,
  endDate: string,
) => string;
export declare const computeDataBasedOnInterval: (
  startDate: string,
  endDate: string,
  existingData: CHART_DATA_VALUE_TYPE[],
  dateOffset?: string,
) => {
  mutableData: CHART_DATA_VALUE_TYPE[];
  dateHistogramInterval: RegExpExecArray | null;
};
export declare const dateFormatter: (
  dateValue: number,
  dateFormat: string,
  interval: RegExpExecArray | null,
) => string;
