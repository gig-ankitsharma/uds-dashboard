import { TRANSFORMED_TABLE_DATA_TYPE } from "../charts";
import {
  API_FILTER_TYPE,
  API_PAYLOAD_DATA_TYPE,
  CONFIG_API_AGGREGATION_TYPE,
} from "../data-fetch-layer";
import {
  BAR_CHART_RESPONSE_DATA_TYPE,
  TABULAR_CHART_RESPONSE_DATA_TYPE,
} from "../reducer";
import { STAT_CARD_INPUT_DATA_TYPE } from "../row/stat-column/stat-column";

export enum CHART_TYPE {
  STAT_CARD = "stat-card",
  BASIC_DONUT = "basic-donut",
  BASIC_BARS = "basic-bars",
  BASIC_HISTOGRAM = "basic-histo",
  BASIC_TABLE = "basic-table",
}

interface MAPPING_DETAILS_TYPE {
  key: string;
  value?: string;
  color?: string;
}

export type LABEL_MAPPING_TYPE = {
  [key: string]: MAPPING_DETAILS_TYPE;
};

export interface API_DATA_TYPE {
  payload: API_PAYLOAD_DATA_TYPE;
}

// CHART_OPTIONS_TYPE is used in /src/row/column/column.tsx
export interface CHART_OPTIONS_TYPE {
  type: CHART_TYPE;
  options?: {
    filter?: {
      enable: boolean;
      attr: string;
    };
    search?: {
      enable: boolean;
      attr: string;
    };
    label?: string;
  };
}

export interface TRANSFORMED_TABLE_THEAD_DATA_TYPE {
  key: string;
  mappedKey?: string;
}

export interface TRANSFORMED_TABLE_TBODY_DATA_TYPE {
  [key: string]: {
    originalVal: string;
    transformedVal: string | (() => JSX.Element);
  };
}

// generic mapper function
export type DYNAMIC_FIELD_MAPPER_FUNCTION_TYPE = (
  data: TABULAR_CHART_RESPONSE_DATA_TYPE[] | BAR_CHART_RESPONSE_DATA_TYPE[],
) => Promise<any> | any;

// stat card mapper function
export type STAT_CARD_DATA_DYNAMIC_MAPPER = (
  data: TABULAR_CHART_RESPONSE_DATA_TYPE[],
) => Promise<STAT_CARD_INPUT_DATA_TYPE> | STAT_CARD_INPUT_DATA_TYPE;

// table col mapper function
export type TABLE_COL_DATA_DYNAMIC_MAPPER = (
  data: TRANSFORMED_TABLE_DATA_TYPE[],
) => Promise<TRANSFORMED_TABLE_DATA_TYPE> | TRANSFORMED_TABLE_DATA_TYPE;

interface PLAIN_CHART_DETAILS extends CHART_OPTIONS_TYPE {
  type: CHART_TYPE;
  mappings:
    | MAPPING_DETAILS_TYPE[]
    | DYNAMIC_FIELD_MAPPER_FUNCTION_TYPE
    | STAT_CARD_DATA_DYNAMIC_MAPPER
    | TABLE_COL_DATA_DYNAMIC_MAPPER;
  aggr: CONFIG_API_AGGREGATION_TYPE[];
  filters: API_FILTER_TYPE;
  mockFilters: API_FILTER_TYPE; // in case the localStorage.getItem("use-dummy-uds-apis") is "true"
  span?: number;
}

interface CHART_COL extends PLAIN_CHART_DETAILS {
  title: string;
  label?: string;
  icon: string;
}

interface TAB_DETAILS extends PLAIN_CHART_DETAILS {
  value: string;
  isActive?: boolean;
}

interface TAB_COL {
  title: string;
  tabs: TAB_DETAILS[];
  span?: number;
  icon: string;
}

export interface STAT_COL_MAPPING_DETAILS_TYPE extends MAPPING_DETAILS_TYPE {
  icon: string;
}
interface STAT_COL extends PLAIN_CHART_DETAILS {
  mappings: STAT_COL_MAPPING_DETAILS_TYPE[] | STAT_CARD_DATA_DYNAMIC_MAPPER;
}

// this is a global type for the library master input data
export interface MASTER_INPUT_BASIC_ROW_TYPE {
  type: string;
  cols: (STAT_COL | CHART_COL | TAB_COL)[];
}

export class NetworkError extends Error {
  constructor(public statusCode: number) {
    super(`Network Error with status: ${statusCode}`);
  }
}

export interface KEY_VALUE_PAIR_TYPE {
  key: string;
  value: string;
}
