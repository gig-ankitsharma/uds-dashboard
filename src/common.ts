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
  url: string;
  payload: any;
  mappings: LABEL_MAPPING_TYPE;
}

// CHART_OPTIONS_TYPE is used in row.tsx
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

interface PLAIN_CHART_DETAILS extends CHART_OPTIONS_TYPE {
  type: CHART_TYPE;
  mappings: MAPPING_DETAILS_TYPE[];
  aggr: any;
  filters: any;
  minWidth?: string;
}

interface CHART_COL extends PLAIN_CHART_DETAILS {
  title: string;
  label?: string;
  icon: string;
}

interface STAT_COL extends PLAIN_CHART_DETAILS {
  mappings: STAT_COL_MAPPING_DETAILS_TYPE[];
}

interface TAB_DETAILS extends PLAIN_CHART_DETAILS {
  value: string;
  isActive?: boolean;
}

interface TAB_COL {
  title: string;
  tabs: TAB_DETAILS[];
  minWidth?: string;
  icon: string;
}

export interface STAT_COL_MAPPING_DETAILS_TYPE extends MAPPING_DETAILS_TYPE {
  icon: string;
}

export interface MASTER_INPUT_BASIC_ROW_TYPE {
  type: string;
  minHeight: string; // in pixels (min screen height is 800px for the application)
  cols: (STAT_COL | CHART_COL | TAB_COL)[];
}

export const arrayToObject = <T extends Record<K, any>, K extends keyof any>(
  array: T[] = [],
  getKey: (item: T) => K,
) =>
  array.reduce(
    (obj, cur) => {
      const key = getKey(cur);
      return { ...obj, [key]: cur };
    },
    {} as Record<K, T>,
  );

export const addAlphaToHex = (hex: string, alphaPercentage: number) => {
  hex = hex.replace("#", "");

  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((c) => c + c)
      .join("");
  }

  const alpha = Math.round((alphaPercentage / 100) * 255);
  // convert to a 2 digit hex code
  const alphaHex = alpha.toString(16).padStart(2, "0");

  return `#${hex}${alphaHex}`;
};
