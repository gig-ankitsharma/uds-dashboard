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

export type CHART_MAPPING_TYPE =
  | LABEL_MAPPING_TYPE
  | DYNAMIC_FIELD_MAPPER_FUNCTION_TYPE;

export interface API_DATA_TYPE {
  payload: any;
  mappings?: CHART_MAPPING_TYPE;
}

// CHART_OPTIONS_TYPE is used in /src/row/column/column.tsx
export interface CHART_OPTIONS_TYPE {
  options?: {
    filter: {
      enable: boolean;
      attr: string;
    };
    search: {
      enable: boolean;
      attr: string;
    };
    label: string;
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

export interface TRANSFORMED_TABLE_DATA_TYPE {
  thead: TRANSFORMED_TABLE_THEAD_DATA_TYPE[];
  tbody: TRANSFORMED_TABLE_TBODY_DATA_TYPE[];
}

export type DYNAMIC_FIELD_MAPPER_FUNCTION_TYPE = (
  data: TRANSFORMED_TABLE_DATA_TYPE,
) => Promise<TRANSFORMED_TABLE_DATA_TYPE> | TRANSFORMED_TABLE_DATA_TYPE;

interface PLAIN_CHART_DETAILS extends CHART_OPTIONS_TYPE {
  type: CHART_TYPE;
  mappings: MAPPING_DETAILS_TYPE[] | DYNAMIC_FIELD_MAPPER_FUNCTION_TYPE;
  aggr: any;
  filters: any;
  span?: string;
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
  span?: string;
  icon: string;
}

export interface STAT_COL_MAPPING_DETAILS_TYPE extends MAPPING_DETAILS_TYPE {
  icon: string;
}
interface STAT_COL extends PLAIN_CHART_DETAILS {
  mappings: STAT_COL_MAPPING_DETAILS_TYPE[];
}

// this is a global type for the library master input data
export interface MASTER_INPUT_BASIC_ROW_TYPE {
  type: string;
  minHeight: string; // in pixels (min screen height is 800px for the application)
  cols: (STAT_COL | CHART_COL | TAB_COL)[];
}

export class NetworkError extends Error {
  constructor(public statusCode: number) {
    super(`Network Error with status: ${statusCode}`);
  }
}
