import {
  DYNAMIC_FIELD_MAPPER_FUNCTION_TYPE,
  STAT_CARD_DATA_DYNAMIC_MAPPER,
  TABLE_COL_DATA_DYNAMIC_MAPPER,
} from "./types";

export interface GENERAL_MAPPING_DATA_TYPE {
  [key: string]: {
    key: string;
    value?: string;
    color?: string;
    icon?: string;
  };
}

export type MAPPING_ROW_DATA_TYPE =
  | null
  | GENERAL_MAPPING_DATA_TYPE
  | DYNAMIC_FIELD_MAPPER_FUNCTION_TYPE
  | STAT_CARD_DATA_DYNAMIC_MAPPER
  | TABLE_COL_DATA_DYNAMIC_MAPPER;

interface GLOBAL_COMMUNICATOR_TYPE {
  getToken: null | (() => Promise<string>);
  mappings: {
    [key: string]: MAPPING_ROW_DATA_TYPE;
  };
}

// Type guard function
function isGeneralMappingDataType(obj: any): obj is GENERAL_MAPPING_DATA_TYPE {
  // Check that obj is an object and not null
  if (typeof obj !== "object" || obj === null) {
    return false;
  }

  // Iterate through each property in obj
  for (const key in obj) {
    const entry = obj[key];

    // Check that each entry is an object with a 'key' property of type string
    if (
      typeof entry !== "object" ||
      entry === null ||
      typeof entry.key !== "string"
    ) {
      return false;
    }

    // Check optional properties: 'value', 'color', and 'icon' if they exist
    if (
      ("value" in entry && typeof entry.value !== "string") ||
      ("color" in entry && typeof entry.color !== "string") ||
      ("icon" in entry && typeof entry.icon !== "string")
    ) {
      return false;
    }
  }

  return true;
}

function isDynamicMappingFunctionType(
  data: any,
): data is DYNAMIC_FIELD_MAPPER_FUNCTION_TYPE {
  // Check if data is a function
  if (typeof data === "function") {
    return true;
  }

  return false;
}

export const isNonTabMapDataType = (
  data: any,
): data is MAPPING_ROW_DATA_TYPE => {
  if (
    data == null ||
    isDynamicMappingFunctionType(data) ||
    isGeneralMappingDataType(data)
  ) {
    return true;
  }

  return false;
};

export const globalCommunicator: GLOBAL_COMMUNICATOR_TYPE = {
  getToken: null,
  mappings: {},
};
